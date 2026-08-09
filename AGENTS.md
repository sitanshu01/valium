# AGENTS.md

## Project Overview
Building a Claude/ChatGPT-style AI chat web app. Clean, minimal, conversation-focused UI with a left sidebar (chat history), a central chat thread, and a bottom composer/input bar — similar to claude.ai / chat.openai.com.

**Reference UI:** See `/design/screenshots` (or attached images) for the exact layout, spacing, and visual style to match. When in doubt, prioritize matching the reference images over inventing new patterns.

---

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Components:** shadcn/ui — always prefer a shadcn primitive over building one from scratch (Button, Dialog, DropdownMenu, ScrollArea, Textarea, Avatar, Tooltip, Sheet/Drawer for mobile sidebar, Skeleton for loading states, etc.)
- **Animation:** GSAP (+ `@gsap/react`'s `useGSAP` hook for React-safe animation lifecycle and cleanup)
- **Icons:** lucide-react (shadcn's default icon set)
- **State:** React state/context for UI state; keep chat data fetching separate from animation logic
- **Fonts:** next/font for optimized font loading

Do not introduce alternative UI kits (MUI, Chakra, Ant Design) or alternative animation libraries (Framer Motion, react-spring) unless explicitly asked — this project standardizes on GSAP for all motion.

---

## Project Structure

```
app/
  layout.tsx              # Root layout, fonts, theme provider
  page.tsx                # Main chat page
  (chat)/
    [chatId]/page.tsx     # Individual conversation route
components/
  ui/                      # shadcn components (generated, don't hand-edit unless necessary)
  chat/
    sidebar.tsx            # Chat history sidebar
    sidebar-item.tsx
    chat-thread.tsx        # Message list/scroll container
    message-bubble.tsx     # Single user/assistant message
    composer.tsx           # Bottom input bar (textarea + send button)
    typing-indicator.tsx
    empty-state.tsx        # "How can I help you today?" landing state
  layout/
    header.tsx
    mobile-nav.tsx
lib/
  utils.ts                 # cn() and other helpers
  gsap/
    animations.ts           # Shared, reusable GSAP animation functions
hooks/
  use-gsap-*.ts             # Custom animation hooks, one concern per hook
```

---

## UI / Design Guidelines

- Match the attached reference screenshots for: sidebar width and collapse behavior, message bubble style (user vs. assistant differentiation), composer shape/shadow, spacing rhythm, and color palette (light + dark mode).
- Use Tailwind's `dark:` variants throughout — both apps this is modeled on support dark mode natively, assume this project does too.
- Sidebar should be collapsible/hideable on desktop and become a `Sheet` (slide-over drawer) on mobile — don't build a separate mobile sidebar component from scratch.
- Assistant responses should support streaming text rendering (token-by-token or chunked reveal), not just plain state swap.
- Keep the composer sticky at the bottom of the viewport, auto-growing `Textarea` up to a max height, then scrolling internally.
- Respect safe-area insets on mobile for the composer.

---

## GSAP Usage Rules

- Always use the `useGSAP()` hook from `@gsap/react` inside components — never raw `useEffect` + manual `gsap.context()` cleanup. This handles scoping and cleanup automatically on unmount/re-render.
- Register any plugins once, in a single client-side module (e.g. `lib/gsap/register.ts`), not scattered per-component.
- Prefer `gsap.timeline()` over chained separate tweens when animating sequences (e.g. message entrance + avatar + timestamp).
- Suggested animation targets:
  - New message entrance: fade + slight upward translate, staggered if multiple render at once
  - Sidebar open/close: width/opacity transition, not a hard toggle
  - Typing/thinking indicator: looping dot animation via timeline `repeat: -1`
  - Empty-state landing content: subtle entrance animation on first load only (don't replay on every navigation)
- Keep animation durations short and purposeful (150–400ms for UI chrome, up to 600ms for page-level entrances). This is a productivity tool, not a marketing site — motion should feel snappy, not decorative.
- Respect `prefers-reduced-motion`; gate non-essential animations behind a check.
- Do not animate layout-affecting properties (width/height) when a `transform`/`opacity` equivalent will do, for performance.

---

## shadcn/ui Conventions

- Install components via the shadcn CLI (`bunx shadcn@latest add <component>`) rather than hand-writing equivalents.
- Compose, don't fork: wrap shadcn primitives in your own `components/chat/*` components rather than duplicating and modifying `components/ui/*` directly.
- Use `cn()` from `lib/utils.ts` for all conditional class merging.
- Use shadcn's `ScrollArea` for the chat thread and sidebar scroll containers instead of native overflow for consistent scrollbar styling.

---

## Sound Feedback (Click Sounds)

The app should play a subtle click/tap sound on interaction — including clicks on empty/free space, not just buttons — similar to the tactile feedback in native apps.

- Create a single global sound utility: `lib/sound/use-click-sound.ts` (or `lib/sound/sound-manager.ts`), don't scatter `new Audio()` calls across components.
- Use the Web Audio API (`AudioContext`) rather than plain `<audio>` tags for low-latency playback — `<audio>` elements have noticeable delay on repeated rapid triggers.
- Preload the sound file(s) once at app mount (e.g. in a `SoundProvider` client component in the root layout) and decode into an `AudioBuffer`, then play via `AudioBufferSourceNode` on each click. This avoids re-fetching/re-decoding on every interaction.
- Attach a single global `click` (or `pointerdown`) listener at the document/window level inside the `SoundProvider`, rather than adding an `onClick` handler to every element — this is what makes clicks on empty space (not just interactive elements) also produce sound.
- Keep it lightweight: one short click sound (~50–150ms, small file size, e.g. `.mp3` or `.wav` a few KB). Optionally vary volume/pitch slightly per click (`playbackRate` randomized ±5%) so rapid clicking doesn't sound robotic/repetitive.
- Respect user control:
  - Add a mute toggle (persist preference in `localStorage`, default can be on or off — confirm with product/design).
  - Respect `prefers-reduced-motion`-style user preference where relevant, and never play sound before user's first interaction (browsers block autoplay of `AudioContext` until a user gesture — resume/init the context lazily on first click).
- Don't block or delay the actual click handler/navigation while playing the sound — fire-and-forget, sound playback must never be `await`-ed in the interaction path.
- Debounce/throttle if needed so extremely rapid clicking (e.g. holding down, spam-clicking) doesn't stack overlapping sounds into distortion — allow overlap up to a small cap (e.g. max 3–4 concurrent voices).

---

## Code Style

- TypeScript strict mode; no `any` unless justified with a comment.
- Functional components only, named exports for components, default export only for Next.js page/layout files.
- Co-locate component-specific types in the same file unless shared across 3+ files, then move to `types/`.
- Keep components under ~200 lines; extract sub-components/hooks when they grow past that.
- No inline styles — Tailwind classes only, except for values GSAP must set dynamically at runtime.

---

## Commands

This project uses **Bun** as the package manager and runtime — not npm/yarn/pnpm.

```bash
bun install        # install dependencies
bun dev             # start dev server (next dev)
bun run build       # production build — must pass before considering a task done
bun run lint        # eslint
bunx shadcn@latest add <component>   # add a shadcn component
```

- Use `bun add <pkg>` / `bun remove <pkg>` for dependency changes — never run `npm install` or generate a `package-lock.json`.
- Commit `bun.lockb` (or `bun.lock`), not `package-lock.json` or `yarn.lock`.
- If a script isn't a native Bun command (e.g. `next dev`), it's still invoked via `bun run <script>` or `bun <script>` as defined in `package.json`.

Always run `bun run build` (or at minimum `bun run lint`) after non-trivial changes and fix errors before finishing a task.

---

## Things to Avoid

- Don't add a UI library alongside shadcn — extend/compose shadcn instead.
- Don't use Framer Motion, CSS-only keyframe animations for anything meant to be a GSAP-driven interaction, or inline `<style>` animation blocks — route all JS-driven motion through GSAP.
- Don't hardcode colors — use the Tailwind theme tokens/CSS variables defined in `globals.css` so light/dark mode stays consistent.
- Don't fetch/stream logic inside animation components — keep data and motion concerns separate.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
