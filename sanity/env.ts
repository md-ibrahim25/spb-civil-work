// Sanity project settings. The Vercel ↔ Sanity integration sets these environment variables
// (Vercel → Project → Settings → Environment Variables). `vercel env pull` copies them locally.

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = "2026-12-01";

// Without a project the site uses the built-in content in content/*.ts.
export const sanityConfigured = Boolean(projectId);
