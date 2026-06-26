# Focus

A minimalist Pomodoro timer built with **SvelteKit** (Svelte 5 runes) and themed
with the **[Catppuccin](https://github.com/catppuccin/catppuccin)** palette — light
(Latte) and dark (Mocha), following the system preference by default.

- Circular progress ring with focus / short break / long break modes
- Daily focus goal with live progress, remaining time and a projected "goal by" clock
- Long-break cycles, auto-start, and synthesized alert sounds (Web Audio — no assets)
- Presets — save the full settings as a named profile and switch between them in one click (up to 24)
- Keyboard shortcuts: `Space` play · `N` next · `R` reset · `S` settings · `Esc` close — the single-key shortcuts are disableable (WCAG 2.1.4)
- Light / dark / system theme (Catppuccin Latte & Mocha) with 14 accent colors
- Installable as a PWA — web manifest, standalone display and maskable icons, so it runs in its own window
- Settings drawer: durations, long breaks, behavior, and 5 alert sounds (Soft Chime · Bell · Ping · Marimba · None) with volume and a preview button
- Localized into 6 languages (EN · AR · ES · FR · HI · ZH) with full RTL for Arabic
- The tab title counts down and the favicon recolors to reflect the timer's state at a glance
- Everything persists to `localStorage`; daily counters roll over at midnight (or reset on demand from the footer)

## Tech stack

- **[SvelteKit](https://kit.svelte.dev) 2** + **Svelte 5** (runes), built with **[Vite](https://vite.dev) 8** and **TypeScript**
- **[Tailwind CSS](https://tailwindcss.com) v4** via `@tailwindcss/vite` — CSS-first config (`@theme` / `@theme inline` in `src/app.css`)
- **[bits-ui](https://bits-ui.com)** headless primitives for the interactive controls (Dialog, Popover, Select, Slider, Switch, Toggle, RadioGroup)
- **[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)** for i18n — see [Internationalization](#internationalization)
- Self-hosted fonts via **[@fontsource](https://fontsource.org)** — Inter Variable (UI) and JetBrains Mono (numerals), bundled locally (no network fetch)
- Deployed through **`@sveltejs/adapter-auto`** (Vercel — see [Deployment](#deployment))

## Prerequisites

This project uses [**bun**](https://bun.sh) as its package manager and runtime.

```sh
# install bun (if needed)
curl -fsSL https://bun.sh/install | bash
```

Bun is all you need for the standard local workflow. Two optional paths pull in
extra tooling:

- [**Local dev in Docker**](#local-dev-in-docker-optional) — needs Docker with
  the Compose v2 plugin (`docker compose`); you don't have to install Bun on the host.
- The [**`make` shortcuts**](#make-targets) (e.g. `make dev`) — need GNU Make.

## Developing

```sh
bun install
bun run dev          # start the dev server
bun run dev --open   # …and open it in a browser
```

## Building

```sh
bun run build        # production build
bun run preview      # preview the production build
bun run check        # compile messages, sync types, then run svelte-check
```

> The app is client-only (`ssr = false`) and fully prerendered, so the build is
> entirely static. It deploys via SvelteKit's default `@sveltejs/adapter-auto` —
> see [Deployment](#deployment) below.

## Deployment

The app is deployed on **[Vercel](https://vercel.com)** using SvelteKit's default
`@sveltejs/adapter-auto`, which detects the host at build time and selects the
right adapter (adapter-vercel on Vercel) — nothing to configure. Every route is
prerendered (`ssr = false`), so it ships as static assets plus a thin catch-all
fallback for client-side deep links — no SSR. Import the repository into Vercel
and deploy with the defaults.

```sh
bun run build        # produces the static output Vercel serves
```

## Local dev in Docker (optional)

A containerized dev server with hot-module reload (source bind-mounted) is
available for anyone who'd rather not install Bun locally — it also backs the
`.devcontainer` (VS Code / GitHub Codespaces):

```sh
docker compose -f docker-compose.dev.yml up --build   # -> http://localhost:5173
```

The port is published on loopback only (`127.0.0.1:5173`), so the dev server is
reachable at `http://localhost:5173` on the host but not from other devices on
your LAN — by design. Set `FOCUS_DEV_PORT` to use a different host port.

> Dependencies live only inside the container (the dev stack keeps them in an
> anonymous volume). On every start the container re-runs `bun install`, so after
> changing `package.json` / `bun.lock` a plain restart picks up the new deps — no
> rebuild needed:
>
> ```sh
> docker compose -f docker-compose.dev.yml up
> ```
>
> To force a clean reinstall (e.g. to purge removed packages), reset the volume:
>
> ```sh
> docker compose -f docker-compose.dev.yml up --renew-anon-volumes
> ```

### Dev container / Codespaces

The repo ships a `.devcontainer` that reuses this same stack, so you can skip the
manual setup:

- **VS Code:** with the Dev Containers extension and Docker installed, open the
  repo and choose **Reopen in Container** (this drives your local Docker engine).
- **GitHub Codespaces:** **Code → Create codespace** runs it in the cloud — all
  you need is a browser.

Either way the container runs `bun install`, starts the Vite dev server and
forwards port `5173` automatically, and a curated set of editor extensions
(Svelte, Tailwind, ESLint, Prettier, axe-linter, Web Validator) is preconfigured.

## Make targets

A `Makefile` wraps the common workflows. Run `make` (or `make help`) for the
self-documenting list:

```sh
make             # list every target (default)
make install     # bun install
make dev         # start the dev server
make open        # dev server, opened in a browser
make build       # production build
make preview     # preview the production build
make check       # type-check with svelte-check
make docker-dev  # dev server in Docker (Vite + HMR)
make clean       # remove build artifacts and generated files
```

## Internationalization

UI strings are managed with **[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)**.
Message catalogs live in `messages/<locale>.json` (one per locale: `en`, `ar`,
`es`, `fr`, `hi`, `zh`); `en` is the source of truth. The Vite plugin compiles
them into typed message functions under `src/lib/paraglide/` (generated, git-ignored)
on `dev` / `build`.

- Use messages in code via `import { m } from '$lib/paraglide/messages.js'` → `m.some_key()`.
- The active locale is a reactive `$state` in `src/lib/i18n.svelte.ts`, so changing
  language re-renders instantly (no reload) and is persisted to `localStorage`.
  It also sets `<html lang/dir>`, enabling RTL for Arabic. Pick it from **Settings → Display language**.
- To add a string: add the key to every `messages/*.json`, then reference `m.<key>()`.
- To add a locale: add its code to `locales` in `project.inlang/settings.json`,
  add `messages/<code>.json`, and its endonym to `LOCALE_NAMES` in `src/lib/i18n.svelte.ts`.

## Accessibility

Accessibility is a first-class concern, aiming at WCAG 2.1 Level AAA where practical:

- **Disableable single-key shortcuts** — `Space` / `N` / `R` / `S` can clash with
  assistive tech and speech input, so they honor WCAG 2.1.4 (Character Key
  Shortcuts) by being user-disableable from **Settings** (on by default).
- **Always-visible focus ring** — the focus indicator is decoupled from the
  user-chosen accent (a pale accent could fall below the 3:1 a focus ring needs)
  and uses the theme-aware foreground ink, satisfying WCAG 1.4.11 and 2.4.7.
- **Keyboard focus parity** — interactive elements expose the same affordances on
  `:focus-visible` as on `:hover`, so keyboard users get the same cues as pointer users.
- **AAA text contrast** — body and muted text clear the 7:1 ratio of WCAG 1.4.6
  on every surface, in both Latte and Mocha.
- **44×44 touch targets** — controls use a `.tap-target` helper that expands the
  pointer/touch target to the 44×44 CSS-px minimum without changing the visual size (WCAG 2.5.5).
- **Reduced motion** — animations and transitions are effectively disabled under
  `prefers-reduced-motion: reduce`.
- **Full RTL** — `<html lang>` / `dir` are resolved before first paint so
  right-to-left locales never flash a left-to-right layout.

The `.devcontainer` also bundles the **axe-linter** and **Web Validator** editor
extensions for ongoing checks.

## Project layout

```text
src/
  app.html                    document shell + no-flash theme/locale (RTL) startup script
  app.css                     Catppuccin Latte & Mocha tokens + global styles
  routes/
    +layout.svelte/.ts        client-only shell (ssr disabled)
    +page.svelte              composition + global keyboard shortcuts
  lib/
    timer.svelte.ts           timer state machine, persistence, derived values
    appearance.svelte.ts      theme preference (system/light/dark) → data-theme + theme-color
    theme.ts                  modes, accents, alert-sound options
    utils.ts                  time/duration formatting helpers
    sounds.ts                 Web-Audio alert synth
    i18n.svelte.ts            reactive active-locale store (persistence + RTL)
    paraglide/                generated message/runtime code (git-ignored)
    components/               22 components (TimerCard, TimerRing, Controls, SettingsPanel, …)
messages/                     translation catalogs, one JSON per locale
project.inlang/               inlang project settings (locales, plugins)
static/                       favicon.svg/.ico, apple-touch-icon, PWA manifest + 192/512 icons, robots.txt
```

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for local
setup, the coding conventions, and the pull-request workflow. Participation is
governed by the [Code of Conduct](CODE_OF_CONDUCT.md). Found a security issue?
Please report it privately — see [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE) — © 2026 Leo Bruant. You're free to
use, copy, modify, and redistribute the project, including for commercial
purposes, provided the copyright notice and license text are preserved.

> `package.json` keeps `"private": true` to guard against accidental npm
> publishes; it doesn't restrict the rights granted above — this is a deployable
> app, not a published package.
