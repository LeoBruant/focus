# Security Policy

## Supported versions

Focus is a client-only web app deployed continuously from the `main` branch.
Only the latest deployed version is supported — fixes land on `main` and ship
with the next deploy.

## Reporting a vulnerability

Please **do not** open a public issue for security vulnerabilities.

Instead, report them privately through one of:

- GitHub's [private vulnerability reporting](https://github.com/LeoBruant/focus/security/advisories/new)
  (preferred — **Security → Report a vulnerability**), or
- email **[leo.bruant@proton.me](mailto:leo.bruant@proton.me)** with the details.

Include as much as you can:

- a description of the issue and its impact,
- steps to reproduce (a proof of concept if possible),
- affected URL, browser, and any relevant configuration.

You can expect an acknowledgement within a few days. Once the issue is confirmed
and fixed, the change is deployed and credit is given to the reporter unless you
prefer to remain anonymous.

## Scope

Focus runs entirely in the browser: it has no backend, no accounts, and stores
all state in your browser's `localStorage`. There is no server-side data to
breach. The most relevant classes of issue are therefore client-side — for
example XSS, dependency vulnerabilities, or unsafe handling of persisted state.
Reports along those lines are especially welcome.
