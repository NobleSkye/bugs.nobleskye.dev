https://nobleskye.dev/bugs

# Personal repo for issue with projects & services i provide to people

this repo serves as a personal repository to track issues, projects, and services that I provide to clients. It helps me stay organized and ensures that I can deliver quality work efficiently. 
If you like how this functions and/or want to improve my QoL, you can contribute by forking this repo and opening a pull request. See CONTRIBUTING.MD.

## Bug submission form

There is a small static website in `website/` that can submit an “issue-like” bug report to a webhook.

- Copy `website/config.example.js` to `website/config.js` and set `WEBHOOK_URL`
- Also set `TURNSTILE_SITE_KEY` (Cloudflare Turnstile)
- Run a local server from the repo root: `python3 -m http.server 8080`
- Open: http://localhost:8080/website/

Backend note: the webhook receiver should verify the `turnstileToken` with Cloudflare Turnstile before accepting the report.
