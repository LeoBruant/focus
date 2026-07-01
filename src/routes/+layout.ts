import { dev } from '$app/environment';
import { injectAnalytics } from '@vercel/analytics/sveltekit';

// This is a client-side timer that relies on the wall clock and localStorage,
// so server rendering would only produce a mismatched first frame. Render on
// the client only and prerender the empty shell.
export const ssr = false;
export const prerender = true;

// Inject Vercel Web Analytics
injectAnalytics({ mode: dev ? 'development' : 'production' });
