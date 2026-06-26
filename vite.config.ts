import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';


export default defineConfig({
	plugins: [
		// Compiles the inlang message catalogs (messages/*.json) into typed,
		// tree-shakeable message functions under src/lib/paraglide on dev/build.
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide'
		}),
		// Tailwind CSS v4 — scans the source automatically and emits the utilities
		// used. Theme tokens live in src/app.css (@theme / @theme inline).
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// The app is client-only (`ssr = false`) and fully prerendered, so it
			// deploys as static assets plus a thin catch-all fallback that serves the
			// app shell for client-side deep links (no SSR). adapter-auto detects the
			// host at build time (e.g. Vercel) and selects the matching adapter, so
			// there's nothing to configure. See https://svelte.dev/docs/kit/adapters.
			adapter: adapter()
		})
	]
});
