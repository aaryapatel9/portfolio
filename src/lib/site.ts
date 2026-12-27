/**
 * Absolute base URL for metadata, sitemap, robots and OG image tags.
 *
 * Vercel injects VERCEL_PROJECT_PRODUCTION_URL automatically, so this resolves
 * correctly on deploy without hardcoding a domain. Set NEXT_PUBLIC_SITE_URL to
 * override (e.g. once a custom domain is attached).
 */
function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();
