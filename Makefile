# Focus — a minimalist Pomodoro timer (SvelteKit + bun)
#
# Run `make` or `make help` to see the available targets.

BUN := bun

.DEFAULT_GOAL := help

## help: Show this help message
.PHONY: help
help:
	@echo "Focus — available make targets:"
	@echo
	@grep -E '^## [a-zA-Z_-]+:' $(MAKEFILE_LIST) \
		| sed -e 's/## //' \
		| awk -F ':' '{ printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2 }'

## install: Install dependencies with bun
.PHONY: install
install:
	$(BUN) install

## dev: Start the dev server
.PHONY: dev
dev:
	$(BUN) run dev

## open: Start the dev server and open it in a browser
.PHONY: open
open:
	$(BUN) run dev --open

## build: Create a production build
.PHONY: build
build:
	$(BUN) run build

## preview: Preview the production build
.PHONY: preview
preview:
	$(BUN) run preview

## check: Type-check the project with svelte-check
.PHONY: check
check:
	$(BUN) run check

## check-watch: Type-check in watch mode
.PHONY: check-watch
check-watch:
	$(BUN) run check:watch

## sync: Regenerate SvelteKit's generated types (.svelte-kit)
.PHONY: sync
sync:
	$(BUN) run prepare

## docker-dev: Run the dev server (Vite + HMR) in Docker
.PHONY: docker-dev
docker-dev:
	docker compose -f docker-compose.dev.yml up --build

## clean: Remove build artifacts and generated files
.PHONY: clean
clean:
	rm -rf .svelte-kit build .output .vercel .netlify .wrangler

## distclean: Remove build artifacts and node_modules
.PHONY: distclean
distclean: clean
	rm -rf node_modules
