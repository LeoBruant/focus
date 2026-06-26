# Contributing to Focus

Thanks for your interest in improving Focus! This document covers how to set up
the project locally, the conventions to follow, and how to get changes merged.

By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

Focus uses [bun](https://bun.sh) as its package manager and runtime.

```sh
git clone https://github.com/LeoBruant/focus.git
cd focus
bun install
bun run dev --open   # start the dev server and open it in a browser
```

Prefer not to install bun? A containerized dev server and a `.devcontainer`
(VS Code / GitHub Codespaces) are documented in the
[README](README.md#local-dev-in-docker-optional).

## Before you open a pull request

Please make sure the project still builds and type-checks:

```sh
bun run check        # compile i18n messages, sync types, run svelte-check
bun run build        # production build
```

Both must pass with no errors. `bun run check` should report zero problems.

## Conventions

- **Svelte 5 runes** — components and `.svelte.ts` modules use runes
  (`$state`, `$derived`, `$effect`). Match the existing patterns.
- **TypeScript** — the project is `strict`. Avoid `any`; prefer precise types.
- **Tailwind CSS v4** — styling is utility-first; theme tokens live in
  [src/app.css](src/app.css) via `@theme` / `@theme inline`. Don't hardcode
  colors — use the Catppuccin tokens.
- **Accessibility** — Focus targets WCAG 2.1 AAA where practical. Keep keyboard
  focus parity with hover states, preserve the visible focus ring, and honor
  `prefers-reduced-motion`. See the
  [Accessibility](README.md#accessibility) section.
- **Formatting** — the repo ships a Prettier config via the editor; keep
  diffs minimal and consistent with surrounding code.

## Internationalization

UI strings live in `messages/<locale>.json` (one file per locale), with `en` as
the source of truth.

- To add or change a string, update **every** `messages/*.json` file with the
  same key, then reference it via `m.<key>()` from
  `$lib/paraglide/messages.js`.
- To add a locale, add its code to `locales` in
  [project.inlang/settings.json](project.inlang/settings.json), create
  `messages/<code>.json`, and add its endonym to `LOCALE_NAMES` in
  [src/lib/i18n.svelte.ts](src/lib/i18n.svelte.ts). Don't forget RTL locales in
  the no-flash startup script in [src/app.html](src/app.html).

The compiled output under `src/lib/paraglide/` is generated — never edit or
commit it (it's git-ignored).

## Commit messages and pull requests

- Keep commits focused and write clear, imperative messages
  (e.g. "Add long-break skip control").
- Reference any related issue in the PR description (e.g. `Closes #12`).
- Fill in the pull-request template, and include before/after screenshots for
  any visual change.
- Keep PRs reasonably small and scoped to a single concern where possible.

## Reporting bugs and requesting features

Use the [issue templates](https://github.com/LeoBruant/focus/issues/new/choose).
For anything security-sensitive, follow [SECURITY.md](SECURITY.md) instead of
opening a public issue.
