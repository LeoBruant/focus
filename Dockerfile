# syntax=docker/dockerfile:1

# ============================================================================
# Dev-only image — the base for the containerized local dev environment
# (docker-compose.dev.yml + .devcontainer). Production is deployed on Vercel as
# a static SvelteKit build, so there is no runtime image to ship.
# ============================================================================

# ---- deps: install dependencies once; cached unless the manifest changes ----
# Pin Bun by digest for reproducible builds (= oven/bun:1.3.14-alpine at the time
# of writing). Refresh the digest periodically (e.g. via Renovate) to pick up patches.
FROM oven/bun@sha256:5acc90a93e91ff07bf72aa90a7c9f0fa189765aec90b47bdbf2152d2196383c0 AS deps
WORKDIR /app

# Copy only the files that affect dependency resolution to maximize cache reuse.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
