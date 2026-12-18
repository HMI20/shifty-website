// Links and public settings shared by every page. The Supabase publishable key is
// meant to be public: the leads table only accepts inserts (see the app's migration 0006).
export const SITE_URL = "https://shifty-website.pages.dev";
export const APP_URL = "https://shift-scheduler-96z.pages.dev";
export const SIGNUP_URL = APP_URL + "/?signup";
export const DEMO_URL = "https://demo.shift-scheduler-96z.pages.dev";
export const SUPABASE_URL = "https://lldzwktvaxjeajvwrvfq.supabase.co";
export const SUPABASE_KEY = "sb_publishable_j5t7uDhu4N32t6j6SxymKg_iJnOfS-A";

// Search engines: paste the content="…" value of the "HTML tag" verification method from
// Google Search Console (URL-prefix property for SITE_URL) and Bing Webmaster Tools. null = no tag.
export const GOOGLE_SITE_VERIFICATION = null;
export const BING_SITE_VERIFICATION = null;
// Error monitoring (Sentry, EU region): the project's DSN, e.g. "https://KEY@oNNN.ingest.de.sentry.io/NNN".
// null = off. Sends only the error, the browser and the page path (no query string, no form data).
export const SENTRY_DSN = null;

// Cloudflare Turnstile on the forms (bot check). Read from the build's environment, so no
// key lives in the code: set TURNSTILE_SITE_KEY in the Pages project (and the two secrets
// functions/api/lead.js needs). Not set = off, and the forms post straight to the database as before.
export const TURNSTILE_SITE_KEY = (typeof process !== "undefined" && process.env.TURNSTILE_SITE_KEY) || null;
