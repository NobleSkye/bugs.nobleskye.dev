// Copy this file to website/config.js and set your webhook URL.
//
// Notes:
// - If you host this as a static site and set a third-party webhook URL here,
//   that URL is public to anyone who can view the page source.
// - If you need to keep the webhook secret, point this at your own backend
//   endpoint (same-origin) and have the backend forward to the real webhook.

// Example:
// const WEBHOOK_URL = 'https://example.com/my/webhook';

const WEBHOOK_URL = '';

// Cloudflare Turnstile (CAPTCHA)
//
// Create a Turnstile widget in Cloudflare and paste the *site key* here.
// The form will send a `turnstileToken` to your webhook.
// Your backend should verify it with the Turnstile *secret key* before accepting.
//
// Docs: https://developers.cloudflare.com/turnstile/
const TURNSTILE_SITE_KEY = '';
