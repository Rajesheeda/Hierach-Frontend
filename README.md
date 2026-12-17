# hierachai.com

Company website for HierachAI, plus a tamper-proof certificate system for interns and trainees.
It is hosted on **Netlify (Free plan)**. The domain is registered at GoDaddy.

## Project layout

```
public/                     ← everything served on hierachai.com
  index.html                  homepage
  styles.css / script.js      shared design + homepage behaviour
  data/site-content.json      Products, Achievements, MoUs (edit this, not the HTML)
  assets/                     logo, favicon, optional signature.png
  verify/                     public certificate check  (/verify/?id=HAI-2026-XXXXXXXX)
  admin/                      password-protected certificate issuing (/admin/)
netlify/functions/          server code (Netlify Functions)
  cert-verify.mjs             GET  /api/verify?id=…
  cert-admin.mjs              GET/POST/PATCH/DELETE /api/admin/certificates
netlify/lib/certificates.mjs  storage (Netlify Blobs), auth, validation
scripts/dev-server.mjs      local server (no Netlify account needed)
netlify.toml                build settings + security headers
legacy/                     the previous site, kept for reference (not deployed)
```

## Run locally

Requires Node.js 20+.

```powershell
npm install
npm run dev
```

Open http://localhost:8888. The admin page is http://localhost:8888/admin/. Locally its password is the value in `.env.example`; create a `.env` file to override it.
Certificates created locally are saved in `.local-data/certificates.json`, never on the live site.

Items marked `"placeholder": true` in `data/site-content.json` appear **only on localhost**.

## Updating content

| What | Where |
|---|---|
| Hackathon products, achievements, stats, MoUs | `public/data/site-content.json` |
| MoU partner logos | put the image in `public/assets/partners/` and set `"logo": "/assets/partners/name.png"` |
| Signature on certificates | save a transparent PNG as `public/assets/signature.png` |
| Services, mission, leadership, contact text | `public/index.html` |
| Product case studies, Security, Privacy, Terms pages | `scripts/build-pages.mjs`, then run `npm run pages` (it copies the icon set and footer from `public/index.html`) |
| Colours / fonts | top of `public/styles.css` (`:root`) |

## How certificates prevent fakes

Each certificate gets a random ID (for example `HAI-2026-7Q4KX9AB`, about 1 trillion possible values) and a QR code that opens
`https://hierachai.com/verify/?id=…`. The record exists only in HierachAI's Netlify storage, which only the admin password can write to.
A home-made certificate either has an ID that shows **Not found**, or shows details that don't match the printed name.
Certificates can be **revoked** later without deleting them.

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for putting it live and for the costs.
