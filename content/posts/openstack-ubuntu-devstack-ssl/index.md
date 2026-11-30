---
title: OpenStack on Ubuntu with DevStack and SSL
description: Step-by-step guide to installing OpenStack on an Ubuntu server with DevStack and securing the Horizon dashboard with a Let's Encrypt SSL certificate.
date: 2024-09-05
draft: false
slug: /blog/openstack-on-ubuntu-with-devstack-and-ssl
tags:
  - OpenStack
  - DevOps
  - SSL
  - Cloud
---

OpenStack is a robust open-source platform that allows you to build and manage both public and private clouds. Setting up OpenStack using DevStack on Ubuntu is an excellent way to explore its capabilities, especially if you’re looking to implement a secure cloud environment with SSL certificates. In this article, I’ll guide you through the step-by-step process of setting up OpenStack on an Ubuntu server using DevStack and configuring SSL to ensure secure communications.

## Step 1: Prepare Your Ubuntu Server

It’s essential to ensure that your Ubuntu server is up to date and ready for the task. Start by updating your system’s package list and upgrading installed packages:

```bash
sudo apt-get update && sudo apt-get upgrade -y
```

Next, install a few necessary dependencies that DevStack requires:

```bash
sudo apt-get install -y git vim curl
```

These tools will help you manage files and download the required repositories for setting up OpenStack.

## Step 2: Clone the DevStack Repository

DevStack is a script that quickly sets up OpenStack on your machine, making it perfect for testing and development environments. To begin, clone the DevStack repository from the OpenStack Git repository. You can visit the official page [Devstack](https://docs.openstack.org/devstack/latest/) for more details.

create a seperate user not neccessary (But Reccommended)

```bash
sudo useradd -s /bin/bash -d /opt/stack -m stack
```

provide this user all root level ,stack user must have executable permission for all

```bash
sudo chmod +x /opt/stack
echo "stack ALL=(ALL) NOPASSWD: ALL" | sudo tee /etc/sudoers.d/stack
sudo -u stack -i
```

Download the Devstack

```bash
git clone https://opendev.org/openstack/devstack
cd devstack
```

The devstack repo contains a script that installs OpenStack and templates for configuration files.

now create a local configuration file

```bash
nano local.conf
```

```ini
[[local|localrc]]
ADMIN_PASSWORD=secret
DATABASE_PASSWORD=$ADMIN_PASSWORD
RABBIT_PASSWORD=$ADMIN_PASSWORD
SERVICE_PASSWORD=$ADMIN_PASSWORD
```

add above configuration in local.conf file and click CTRL+’O’ for “save” and CTRL+’X’ for “exit” (look for nano documentation for details). now start the install process

```bash
./stack.sh
```

now it can ask the password again create those passoword if ask.

Your DevStack installation will include key OpenStack components like Keystone, Glance, Nova, Placement, Cinder, Neutron, and Horizon. You’ll also have access to floating IPs, allowing guest instances to connect to the externally ,but in same network.

## Step 3: Setup the SSL

After a successful installation, you’ll see the IP addresses where your Horizon Dashboard and Keystone services are live. However, by default, the Horizon Dashboard is only accessible within your local network.

To make the dashboard accessible globally, you’ll need a static IP address for your server. This ensures that your server can be consistently reached from outside your local network.

Next, configure port forwarding on your router:

**Open Ports 80 (HTTP) and 443 (HTTPS):**

Log in to your router’s admin interface, locate the port forwarding section, and forward traffic on ports 80 and 443 to the local IP address of your Horizon Dashboard.

Go to your domain provider’s dashboard and add an A record to point your domain to the static IP address of your OpenStack server. To verify which IP your domain is pointing to, use the nslookup command:

```bash
nslookup your-domain.com
```

If nslookup shows unknown IPs or incorrect information, make sure to remove any unnecessary A records and only keep the relevant ones that point to your server’s static IP.

**Install Certbot and Apache2 Dependencies:**

To secure your domain with SSL, you’ll need to install Certbot, a tool that helps you obtain SSL certificates from Let’s Encrypt, and Apache2 along with its dependencies. Run the following commands to install these components:

```bash
sudo apt-get update
sudo apt-get install -y certbot python3-certbot-apache
```

These commands will install Certbot and the Apache plugin for Certbot, which automates the process of obtaining and installing SSL certificates.

now , Edit the Apache Configuration File:

```bash
sudo nano /etc/apache2/sites-available/horizon.conf
```

**Update the VirtualHost for Port 443:**

In the file, find the existing `<VirtualHost *:80>` section. Change it to `<VirtualHost *:443>` to enable SSL:

add these lines

```apacheconf
ServerName your-domain.com
ServerAlias your-static-ip
ServerAlias localhost

DocumentRoot /var/www/horizon

<Directory "/var/www/">
  Options Indexes FollowSymLinks MultiViews
  AllowOverride None
  Require all granted
</Directory>
SSLEngine on
```

**Add a VirtualHost for Port 80:**

```apacheconf
<VirtualHost *:80>
  ServerName your-domain.com
  ServerAlias your-static-ip

  RedirectMatch permanent (.*) https://your-domain.com$1
</VirtualHost>
```

**Enable the SSL Module and Restart Apache:**

```bash
sudo a2enmod ssl
sudo systemctl restart apache2
```

**Obtain and Install the SSL Certificate:**

```bash
sudo certbot --apache -d your-domain
```

Follow the prompts to configure the SSL certificate for your-domain.

it will ask some details including email. Certbot will automatically update your Apache configuration to use the new certificate and set up automatic renewal.

**Verify the SSL Configuration:**

```bash
sudo apache2ctl configtest
sudo systemctl restart apache2
```

Congratulations on successfully setting up OpenStack on your Ubuntu server with DevStack and configuring SSL for secure access! 🎉
