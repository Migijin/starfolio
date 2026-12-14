<div align="center">

# Starfolio

**A modern, minimal Astro portfolio template** - built with Astro v6, React, Tailwind CSS v4, shadcn/ui, and MDX. Edit three files, deploy anywhere.

[![Astro](https://img.shields.io/badge/Astro-v6-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[**Live Demo**](https://astro-portfolio-template.stackrater.io) · [Report Bug](https://github.com/webrating/starfolio/issues) · [Request Feature](https://github.com/webrating/starfolio/issues)

![Starfolio preview](./public/starfolio-preview.png)

</div>

## Why Starfolio?

A developer portfolio template that doesn't make you hunt through twenty component files to change your name. Your entire portfolio - bio, work history, projects, skills, hackathons, social links - lives in a single typed data file. The components read from it. You never touch them.

**TL;DR: Edit three config files, deploy in minutes**

## Features

- **Astro v6** - static-first, ships zero JS by default
- **Three-file customization** - edit your data, config, and posts; never touch components
- **Homepage customization** - show/hide sections, control all of the homepage content, + lots more
- **Tailwind CSS v4 + shadcn/ui** - modern, accessible UI primitives
- **Light & dark mode** - automatic system detection, theme variables in one place
- **MDX blog** - full MDX with components, syntax highlighting, code blocks
- **SEO-ready** - meta tags, Open Graph images, sitemap, robots.txt
- **Type-safe** - TypeScript throughout, including your resume data
- **Variable fonts** - swap fonts in seconds via Fontsource
- **Responsive design** - mobile-first, looks great everywhere
- **Standalone Node.js server** with loopback-only startup

## Three files, one portfolio

| File | Controls |
| --- | --- |
| `src/data/resume.tsx` | Your name, bio, work, education, projects, skills, hackathons, social links |
| `src/data/config.ts` | Site URL, SEO, theme colors, font size |
| `src/content/blog/*.mdx` | Blog posts |

## Stack

- [Astro v6](https://astro.build) - static site generator
- [React](https://react.dev) - interactive islands
- [Tailwind CSS v4](https://tailwindcss.com) - styling
- [shadcn/ui](https://ui.shadcn.com) - UI components
- @astrojs/node - standalone deployment adapter
- [pnpm](https://pnpm.io) - package manager

## Quick start

Use Node.js 24.24.0 and pnpm 10.34.10 from the repository root.

```bash
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm dev
```

Open <http://127.0.0.1:4321>. Stop development with Ctrl+C before starting production.

## Customizing your portfolio

### 1. Personal info - `src/data/resume.tsx`

Edit the `DATA` object:

```ts
export const DATA = {
  name: "Your Name",
  initials: "YN",
  url: "https://yoursite.com",
  location: "Your City",
  description: "One-line bio shown in meta and hero",
  summary: "Longer about section, supports markdown links",
  avatarUrl: "/me.png",        // place image in public/
  ogImage: "/og_image.png",    // OG image for social sharing
  skills: [...],
  navbar: [...],
  contact: { email, social },
  work: [...],
  education: [...],
  projects: [...],
  hackathons: [...],
}
```

Replace the placeholder logos in `public/` with your own.

### 2. Site settings - `src/data/config.ts`

```ts
export const CONFIG = {
  site: {
    url: "https://yoursite.com",   // must match astro.config.mjs site
    locale: "en_US",
    twitterHandle: "@yourhandle",
  },
  seo: {
    titleTemplate: "%s | %n",      // %s = page title, %n = your name
    twitterCard: "summary_large_image",
    robots: "index, follow",
  },
  typography: {
    baseFontSize: 100,             // 100 = default, 110 = 10% larger
  },
  theme: {
    radius: "0.625rem",
    light: { background, primary, ... },
    dark:  { background, primary, ... },
  },
}
```

**Changing theme colors:** grab any theme from [ui.shadcn.com/themes](https://ui.shadcn.com/themes) or [tweakcn.com](https://tweakcn.com), copy the CSS variables, and paste them into the `light` / `dark` blocks (strip the `--` prefix, camelCase the property names e.g. `card-foreground` → `cardForeground`).

**Changing font size:** set `baseFontSize` to a percentage - `115` = 15% larger across all text, headings, and links at once.

### 3. Blog posts - `src/content/blog/`

Create a `.mdx` file with this frontmatter:

```mdx
---
title: "Your Post Title"
publishedAt: "2025-01-01"
summary: "One-line description shown in the post list."
image: "https://..."   # optional cover image
---

Your content here. Full MDX - components, code blocks, everything.
```

## Changing fonts

1. Find a variable font at [fontsource.org](https://fontsource.org) (filter by Variable)
2. Install it: `pnpm add @fontsource-variable/<font-name>`
3. In `src/styles/global.css`, swap the `@import` and `--font-sans` value:

```css
@import "@fontsource-variable/inter";
--font-sans: 'Inter Variable', sans-serif;
```

You need both a sans and a mono font. The mono font (`--font-mono`) is used for code blocks. Not every sans font has a matching mono - common pairings:

| Sans | Mono |
| --- | --- |
| `geist` | `geist-mono` |
| `inter` | `jetbrains-mono` |
| `plus-jakarta-sans` | `fira-code` |

## Commands

| Command | Action |
| --- | --- |
| `pnpm install --frozen-lockfile --strict-peer-dependencies` | Install locked dependencies and validate peers |
| `pnpm dev` | Start development on loopback |
| `pnpm portfolio` | [Validate configuration and inspect knowledge](docs/KNOWLEDGE.md) |
| `pnpm check` | Check Astro and TypeScript |
| `pnpm build` | Build the standalone server and client assets |
| `pnpm start` | Serve the production build on loopback |
| `pnpm test:production` | Smoke-test the running production server with the sample content |

## Self-hosting on Linux ARM64

After installation, run `pnpm check`, then `pnpm build`, then `pnpm start`.
Run `pnpm test:production` in a second terminal. Stop with Ctrl+C.
Rebuild and restart after changing content or code.

Keep the installed dependencies, both halves of `dist/`, `server.mjs` and
`src/security-headers.mjs` together in the checkout. Use `pnpm start` to bind
to `127.0.0.1:4321` and apply security headers to every response. Running the
generated entry directly skips the header hook for static files, including
the homepage and articles. The blog index renders on demand for pagination.

The adapter is pinned to 10.0.6 for Astro 6.2.1. TypeScript 5.9.3 satisfies
tsconfck's 5.x peer range. pnpm may report skipped esbuild and sharp install
scripts. The packaged ARM64 binaries worked for the sample build on Debian 13.
This is a local verification setup. Service isolation, HTTPS and public
deployment remain outside Phase 1.

## Project structure

```
src/
├── content/blog/     # MDX blog posts
├── data/
│   ├── resume.tsx    # Your personal data
│   └── config.ts     # Site settings & theme
├── components/       # UI components (no need to edit)
├── layouts/
│   └── Layout.astro  # HTML shell, reads from config.ts
├── pages/
│   ├── index.astro
│   └── blog/
└── styles/
    └── global.css    # Font imports & Tailwind base
public/               # Static assets (images, favicon)
```

## Contributing

Issues and PRs welcome. If you build something with Starfolio, open an issue with a link - happy to feature it in a "Built with Starfolio" section.

## Show your support

If this template saved you time, please **star the repo** - it helps others find it.

## Credits

- [dillionverma/portfolio](https://github.com/dillionverma/portfolio) - the original, and AMAZING, Next.js portfolio this template is inspired by
- [Astro](https://astro.build), [shadcn/ui](https://ui.shadcn.com), [Tailwind CSS](https://tailwindcss.com)

## License

[MIT](LICENSE) - free for personal and commercial use.

---

<div align="center">

**Keywords:** astro portfolio template · astro portfolio theme · astro starter · personal website template · developer portfolio · resume website · astro shadcn template · tailwind portfolio · mdx blog template

</div>
