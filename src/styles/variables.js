import { css } from 'styled-components';

const variables = css`
  :root {
    --dark-navy: #1b1130;
    --navy: #ffffff;
    --light-navy: #f4effc;
    --lightest-navy: #e5d9f8;
    --navy-shadow: rgba(124, 58, 237, 0.14);
    --dark-slate: #7a6d91;
    --slate: #6e6480;
    --light-slate: #554a69;
    --lightest-slate: #241a35;
    --white: #241a35;
    --pure-white: #ffffff;
    --green: #7c3aed;
    --green-tint: rgba(124, 58, 237, 0.08);
    --pink: #a855f7;
    --blue: #8b5cf6;

    --font-sans: 'Calibre', 'Inter', 'San Francisco', 'SF Pro Text', -apple-system, system-ui,
      sans-serif;
    --font-mono: 'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;

    --fz-xxs: 12px;
    --fz-xs: 13px;
    --fz-sm: 14px;
    --fz-md: 16px;
    --fz-lg: 18px;
    --fz-xl: 20px;
    --fz-xxl: 22px;
    --fz-heading: 32px;

    --border-radius: 4px;
    --nav-height: 100px;
    --nav-scroll-height: 70px;

    --tab-height: 42px;
    --tab-width: 120px;

    --easing: cubic-bezier(0.645, 0.045, 0.355, 1);
    --transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);

    --hamburger-width: 30px;

    --ham-before: top 0.1s ease-in 0.25s, opacity 0.1s ease-in;
    --ham-before-active: top 0.1s ease-out, opacity 0.1s ease-out 0.12s;
    --ham-after: bottom 0.1s ease-in 0.25s, transform 0.22s cubic-bezier(0.55, 0.055, 0.675, 0.19);
    --ham-after-active: bottom 0.1s ease-out,
      transform 0.22s cubic-bezier(0.215, 0.61, 0.355, 1) 0.12s;
  }
`;

export default variables;
