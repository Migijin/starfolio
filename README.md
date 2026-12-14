# Starfolio engineering portfolio

This fork renders an external portfolio.yaml and approved public Markdown
with Astro, React and Tailwind. See the [content contract and examples](docs/KNOWLEDGE.md)
and [roadmap](docs/ROADMAP.md). Upstream template components remain for
reference. The live routes ignore the template resume and MDX posts.
Original demo images are under examples/upstream outside the web root.

## Local verification

Use Node 22.12+ and pnpm 10.34.10. Start with the synthetic portfolio.

```sh
pnpm install --frozen-lockfile --strict-peer-dependencies
export PORTFOLIO_CONFIG="$PWD/examples/presentation/portfolio.yaml"
pnpm portfolio config validate
pnpm test
pnpm check
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

Run `pnpm test:production` in another terminal against this fixture.
Optionally run `node tests/browser.mjs` with Playwright available to Node
and its Chromium browser installed. Stop the server with Ctrl+C.
Use `pnpm dev` for development on the same loopback port.

## Standalone server

Set PORTFOLIO_CONFIG to the absolute path of the intended external YAML
before starting. Content changes take effect on the next request.
Builds require no private data. Keep installed dependencies, both halves
of dist/, server.mjs and src/security-headers.mjs together. Use pnpm start
to bind to 127.0.0.1:4321 and apply headers to static assets as well as
server-rendered pages. No public deployment is configured.

## Credits

- [dillionverma/portfolio](https://github.com/dillionverma/portfolio) - the original, and AMAZING, Next.js portfolio this template is inspired by
- [Astro](https://astro.build), [shadcn/ui](https://ui.shadcn.com), [Tailwind CSS](https://tailwindcss.com)

## License

[MIT](LICENSE) - free for personal and commercial use.
