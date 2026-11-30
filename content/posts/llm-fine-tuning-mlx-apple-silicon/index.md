---
title: How LLM Fine-Tuning Actually Works, a Hands-On MLX Guide for Apple Silicon
description: A hands-on walkthrough of fine-tuning a small LLM with LoRA on a MacBook using Apple's MLX framework, and when to use RAG and vector databases instead.
date: 2026-08-01
draft: false
slug: /blog/how-llm-fine-tuning-works-mlx-apple-silicon
tags:
  - LLM
  - Fine-Tuning
  - MLX
  - RAG
---

Ever wondered what actually happens when you “fine-tune” an LLM? Not the marketing version — the actual mechanics underneath.

I decided to find out the only way that actually sticks: by doing it myself. No cloud GPUs, no rented compute, nothing rented at all. Just my MacBook Pro (Apple Silicon) and Apple’s MLX framework. Along the way I kept hitting words that get thrown around a lot in AI — tokenization, attention, back propagation, vector embeddings — and I forced myself to actually understand what each one is doing before moving to the next step. This article is that walkthrough.

If you’ve used a fine-tuned model before but never fine-tuned one yourself, this is for you.

## Setting up the project

**1. Set up your environment:**

```bash
# Create a clean project folder and virtual environment
mkdir ~/llm-finetune-project && cd ~/llm-finetune-project
python3 -m venv venv
source venv/bin/activate

# Install MLX-LM (Apple's fine-tuning + inference toolkit)
pip install mlx-lm
```

That last line installs MLX-LM, Apple’s toolkit for running and fine-tuning language models directly on Apple Silicon. This is what sets up everything you need locally — no external server, no API key.

**2. Test the base model first (sanity check):**

```bash
mlx_lm.generate \
  --model mlx-community/Qwen2.5-0.5B-Instruct-4bit \
  --prompt "What's your favorite algorithm?" \
  --max-tokens 100
```

This auto-downloads the model (roughly 300–400MB) straight from HuggingFace on the first run, and prints a response. If you see text come back, you’re good to move on.

By default, HuggingFace dumps these model files into `~/.cache/huggingface/hub/`. If you’d rather keep that off your internal SSD — say, on an external drive — set this before running any command:

To change the cache location (e.g. if you want it on an external drive to save internal SSD space), set this env variable before running any command:

```bash
export HF_HOME=/path/to/your/preferred/folder
```

Now at this location you can see what is being downlaoded by HuggingFace

```
models/
└── hub/
    └── models--mlx-community--Qwen2.5-0.5B-Instruct-4bit/
        └── snapshots/
            └── <hash>/
                ├── config.json
                ├── model.safetensors
                ├── tokenizer.json
                └── ...
```

Now your modle is ready to talk to you but without fine-tunned lets test our model , MLX has a built-in interactive chat mode:

```bash
mlx_lm.chat --model mlx-community/Qwen2.5-0.5B-Instruct-4bit
```

This drops you into a REPL where you can just type messages back and forth, and it keeps conversation history/context between turns (unlike `mlx_lm.generate`, which is a single one-off prompt each time).

A few useful flags:

```bash
mlx_lm.chat \
  --model mlx-community/Qwen2.5-0.5B-Instruct-4bit \
  --max-tokens 200 \
  --temp 0.7
```

- `--max-tokens` — cap response length per turn
- `--temp` — controls randomness (lower = more focused/deterministic, higher = more varied/creative)

Here’s where things got interesting. I ran a simple test inside the chat:

```
The command list:
- 'q' to exit
- 'r' to reset the chat
- 'h' to display these commands
>> what is my name
In the fictional universe I am a part of, I am named Qwen.
>> ok my name is kartikey
Thank you for your kind words! I am glad to have met you. Is there anything specific you would like to know or discuss further about Kartikey? I am always here to assist you with your questions and provide you with answers.
>> what us my name
My name is Qwen, also known as Qwen1000a.
>> My name is kartikey
Thank you for your feedback! I am glad to have met you and learn about your name. Is there anything else I can help you with today? I will be happy to assist you further as needed.
>> what is my name
My name is Kartikey.
```

The model is giving the answer back as ‘Kartikey’ — so where is this memory being saved, and how is it being retrieved? Let’s understand this first.

**Where the “memory” lives:**

The chat history isn’t being saved to any file at all — it’s just being held in your terminal’s RAM for the duration of this session. `mlx_lm.chat` keeps a running list of your messages + the model’s replies in memory, and each time you type something new, it re-sends the entire conversation so far back into the model so it has context. Nothing gets written to disk. If you press `q` to quit or `r` to reset, that history is gone — there’s no `.json` or database file being updated anywhere in your models folder or elsewhere. ok so this model just take data from me everytime and predict best possible answer

Here’s the mechanical breakdown of what happens inside Qwen2.5–0.5B when you hit enter on a message:

but before getting these thing you need to know about Vector data base how they are different from relational database

## Vector Database

Vector databases store what are called vector embeddings — in simple terms, just huge arrays of numbers. Each number in that array represents some dimension of meaning. If you were saving an image, for example, those dimensions might capture things like color, width, height, clarity, size, mood, or brightness level — dozens or even hundreds of properties packed into a list of numbers.

This is also what people mean when they say a model ‘has 5 billion parameters’ — these parameters are the numbers the model checks against to work out its results. This is exactly why vector databases matter: to predict the best possible answer, the AI needs to find the most probable match using math, and vector embeddings are what make that kind of search possible.

This is also why vector databases scale so much better than relational databases for this kind of task — a SQL table has a fixed, limited number of columns, but a vector database can effectively work with billions of ‘dimensions’ packed into a single embedding, letting you search by meaning instead of exact match.

## Now, the actual fine-tuning: teaching the model your custom Q&A style

Time for the practical part. Let’s set up a small project focused on one goal: teach a small model to reliably answer a specific style of question — in this case, “what is my name?”

I called it `llm-finetune-small-project`.

**1. Building the training data**

```bash
mkdir -p data
cd data
```

Each line in these files is one example, written as a small JSON object showing exactly what the user said and exactly how the model should respond. Create `train.jsonl` and `valid.jsonl` with lines like this:

```json
{"messages": [{"role": "user", "content": "My name is Kartikey. What is my name?"}, {"role": "assistant", "content": "Your name is Kartikey."}]}
{"messages": [{"role": "user", "content": "Hi, I'm Priya. What's my name?"}, {"role": "assistant", "content": "Your name is Priya."}]}
{"messages": [{"role": "user", "content": "Hello, I'm Rohan. What's my name?"}, {"role": "assistant", "content": "Your name is Rohan."}]}
```

I deliberately didn’t just repeat my own name over and over. I mixed in several different names so the model learns the pattern — “whatever name is stated, repeat it back correctly” — instead of memorizing one single fact.

**2. The command to run the training:**

```bash
mlx_lm.lora \
  --model mlx-community/Qwen2.5-0.5B-Instruct-4bit \
  --train \
  --data ./data \
  --iters 200 \
  --adapter-path ./adapters
```

This tells MLX: take this base model, look at everything inside the data folder, run 200 rounds of learning over it, and save whatever it learns into a folder called adapters.

**3. Testing the result:**

Run the same prompt twice — once without your training, once with it — and compare:

```bash
# Baseline — no fine-tuning applied
mlx_lm.generate --model mlx-community/Qwen2.5-0.5B-Instruct-4bit \
  --prompt "My name is Kartikey. What is my name?"

# Fine-tuned — adapter applied on top
mlx_lm.generate --model mlx-community/Qwen2.5-0.5B-Instruct-4bit \
  --adapter-path ./adapters \
  --prompt "My name is Kartikey. What is my name?"
```

The gap between these two answers is the whole point of the exercise. It’s the smallest, clearest way to actually see fine-tuning change a model’s behavior, instead of just reading about it.

**4. What’s actually happening during training — in plain words:**

Forget the jargon for a second. Here’s what’s really going on, one step at a time:

1. The model reads one of your example questions, like “My name is Kartikey. What is my name?”
2. It takes a guess at the answer, word by word — based on whatever it currently knows.
3. Your training file already has the correct answer written down. The training process compares the model’s guess to that correct answer and measures how far off it was. This “how far off” number is called the **loss** — and you’ll literally see it printed on your screen as training runs, getting smaller over time.
4. Since it was wrong (or not confident enough), the training process goes back and slightly adjusts some internal numbers inside the model, in the direction that would have made the correct answer more likely.
5. It does this over and over, for every example, many times over (that’s what `--iters 200` means — 200 rounds of this guess-check-adjust cycle).

That’s it. There’s no understanding, no “aha” moment. It’s just: guess, compare, adjust slightly, repeat — thousands of times — until the guesses start lining up with what you wanted.

**5. What LoRA actually is:**

LoRA stands for Low-Rank Adaptation. Here’s the simple version of what it does.

A model answers questions by doing math on a huge set of internal numbers — its parameters. When the model tries to come up with the next word, it’s running your input through all these numbers to calculate the most likely word to come next.

Normal fine-tuning would go in and directly change all of these existing numbers — a huge, slow, memory-heavy job.

LoRA does something smarter: it leaves every single one of the model’s original numbers completely untouched. Instead, it adds a small extra set of numbers alongside the original ones — think of it as a small patch sitting next to the original model. When the model calculates its answer, it now adds in the effect of this small patch too.

So when the model tries to find the next word, it’s no longer just using its original knowledge — it’s using the original knowledge plus the small correction this new patch is applying. Because that patch was trained specifically on your examples, it nudges the output toward what you wanted, while the huge original knowledge base underneath stays exactly the same.

This is why it’s so much faster and lighter — you’re only training that small patch (often less than 1% the size of the whole model), not the entire thing.

**6. Fine-tuning, in the simplest words possible**

Strip away everything else, and fine-tuning is just this: changing some of the model’s internal numbers so it gives different answers than it did before.

That’s the whole idea. Full fine-tuning changes all the numbers. LoRA changes a small added set of numbers while leaving the rest alone. Either way, you’re adjusting numbers based on examples, so the output shifts toward what you want.

**7. When RAG and vector databases come into the picture:**

Here’s the catch with fine-tuning: every time your information changes, you have to retrain. If you fine-tuned a model on today’s data, and tomorrow that data changes, the model doesn’t magically know — you’d have to go through this whole training process again. That’s real overhead, and it doesn’t scale well if your information updates often.

This is where RAG (Retrieval-Augmented Generation) comes in. Instead of baking information into the model’s numbers through training, RAG keeps the information outside the model, stored in a vector database (the same kind of embeddings we talked about earlier). When you ask a question, the system first searches that database for the most relevant pieces of information, then hands those pieces to the model along with your question — so the model answers using fresh, up-to-date information it was just handed, not information it memorized months ago during training.

No retraining needed when your data changes — you just update the database.

**8. RAG vs. fine-tuning — what’s actually different**

| Aspect            | Fine-tuning                                          | RAG                                            |
| ----------------- | ---------------------------------------------------- | ---------------------------------------------- |
| What it changes   | The model’s internal numbers (behavior, tone, style) | What information the model sees at answer time |
| When data changes | You must retrain                                     | You update the vector database                 |
| Model weights     | Modified, or patched with LoRA                       | Untouched                                      |
| Best for          | Consistent style and behavior                        | Fresh, factual, frequently changing knowledge  |

In short: fine-tuning changes how the model behaves. RAG changes what information the model has access to, without touching the model at all. A lot of real systems actually use both together — fine-tune the model for tone and behavior, and use RAG to keep it current on facts.
