# Migi preview

The shared Astro layout passes the visible page title, page kind and optional
approved detail slug to a React launcher. The component accepts an optional
`disclosure` prop for public retention copy. Keep it consistent with storage
behavior. No query string, profile, knowledge document or configuration
object enters chat.

The nonmodal panel reserves space beside the portfolio from 960 CSS pixels
upward. Smaller screens use a bottom drawer and keep the navigation dock
above it. Escape and Close return focus to the launcher. Print omits the
whole island and the layout adjustments apply only on screen.

Opening the launcher loads assistant-ui. Its local runtime handles streaming,
cancellation, retry and the scrolling viewport. The first response loads
Markdown and Prism with a plain text fallback. User messages stay plain text.
The preview adapter generates canned text locally. Ask for code to exercise
highlighting or send `/error` to simulate a failed turn and retry it.

## History

The sessionStorage keys `migi.open` and `migi.preview.v1` hold panel state
and text snapshots of the current branches in this tab. New conversation
keeps previous chats in the selector. Clear history resets all chats.
Full-page navigation interrupts generation and restores partial text marked
as interrupted. Drafts and alternative retry branches are ephemeral.
Browser session restoration or tab duplication may retain a snapshot.
If storage is blocked or full, changes may only survive in memory.
Messages are never transmitted by the adapter.

## Verification

Run `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, `pnpm check`,
`pnpm test` and `pnpm build`. Start the synthetic site with
`PORTFOLIO_CONFIG="$PWD/examples/presentation/portfolio.yaml" pnpm start`.
Run `pnpm test:production` and
`CHROMIUM=/path/to/chromium node tests/chat.mjs` in another terminal.
The browser suite accepts PORT for a different loopback test server.
Playwright Core needs an available Chromium executable. The synthetic
site uses initials. Verify the approved portrait separately on home,
article index and detail pages when the public presentation uses it.

## Phase 5 boundary

Replace the model factory in Chat.tsx with a ChatModelAdapter for an
application-owned streaming route. Preserve cumulative text updates,
abort propagation and explicit recoverable status. Keep the local preview
available without inference. Validate any page reference against public
presentation records on the server. Treat client history and prompts as
untrusted. Enforce authorization, tool isolation, limits and model selection
server-side. Never put gateway credentials or private endpoints in browser
code. Review the disclosure before enabling transmission. Persistent
history and invitation handling belong to Phase 6.

## Phase 4 production measurements

Compared with the pre-change production assets, the sum of individually
gzipped JS files grew by 245,284 bytes. The lazy chat chunk contributes
178,289 bytes and the Markdown chunk 64,317 bytes. The remaining JS delta
is 2,678 bytes. Gzipped CSS grew by 486 bytes. These are asset measurements,
excluding HTML and transfer headers. The chat chunk is 599,130 bytes before
compression and triggers Vite's size warning.

On the ARM64 host, Node RSS was 87 MiB after startup and 140 MiB after
Chromium loaded home, blog and article pages at three widths. These are
point samples, excluding Chromium and without inference or load testing.
