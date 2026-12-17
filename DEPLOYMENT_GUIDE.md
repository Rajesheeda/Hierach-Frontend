# Deploying hierachai.com (Netlify)

The live site is served by **Netlify** (confirmed: the server answers with `Server: Netlify`). GoDaddy is only where the
domain is registered; its DNS points to Netlify. The old GoDaddy File Manager instructions no longer apply.

> **Important:** Netlify's drag-and-drop upload **cannot run the certificate functions**. Use option A or B below.

## 1. Check how the site deploys today

1. Log in at https://app.netlify.com and open the site for hierachai.com.
2. Go to **Deploys**.
   - If the latest deploys say **"Manual deploy"**, the site was uploaded by drag and drop. Use option A (recommended) or B.
   - If they mention a GitHub repository, the site is already linked. Push this folder to that repository instead.

## 2A. Recommended: deploy from GitHub (automatic deploys)

This folder is already a Git repository connected to GitHub: `Rajesheeda/Hierach-Frontend`, branch `main`.

> If Netlify is already linked to that repository, **pushing to `main` publishes the new site immediately**.
> Set `ADMIN_PASSWORD` (step 3) *before* pushing, and preview first with a branch if you want to be careful.

1. Commit and push from this folder:
   ```powershell
   git add .
   git commit -m "Redesign site and add certificate verification"
   git push origin main
   ```
2. If Netlify is **not** linked yet: open the existing hierachai.com site, go to **Site configuration → Build & deploy → Continuous deployment → Link repository**, and choose `Hierach-Frontend`.
   - Build command: *(leave empty)*
   - Publish directory: `public` (already set in `netlify.toml`)
   - Functions directory: `netlify/functions` (already set in `netlify.toml`)
3. Linking the **existing** site keeps the domain and HTTPS exactly as they are.
   `netlify.toml` overrides any old publish-directory setting in the Netlify UI.

From then on, every `git push` deploys automatically.

## 2B. Alternative: Netlify CLI (no GitHub)

```powershell
npm install -g netlify-cli
netlify login
netlify link          # choose the existing hierachai.com site
netlify deploy --prod
```

## 3. Set the admin password (required for certificates)

Netlify → **Site configuration → Environment variables → Add a variable**

| Key | Value |
|---|---|
| `ADMIN_PASSWORD` | a long random password, **20+ characters** (a password manager can generate one) |

Then trigger a redeploy (**Deploys → Trigger deploy**). The admin page refuses all logins until a password of at least 12 characters is set.
Never put this password in the code or in `.env.example`.

## 3b. Turn on the contact form (Netlify Forms, free)

The contact form on the homepage uses Netlify Forms (free plan: 100 submissions a month).

1. Netlify → **Forms** → **Enable form detection**, then redeploy.
2. After the deploy, a form called **contact** appears under Forms.
3. **Forms → Form notifications → Add notification → Email notification** → send to founder@hierachai.com.

Spam is filtered by a hidden honeypot field. Locally, `npm run dev` only prints submissions in the terminal; nothing is sent.

## 4. Check it works on the live site

1. Open https://hierachai.com: the new design loads, and no "placeholder" items appear.
2. Open https://hierachai.com/admin/, sign in, and issue a **test** certificate. The PDF downloads.
3. Scan the PDF's QR code with your phone. It should open the verify page showing **Valid certificate**.
4. Click **Revoke**, then scan again: it should show **Revoked**.
5. Try https://hierachai.com/verify/?id=HAI-2026-AAAAAAAA: it should show **Not found**.
6. Back in admin, **Delete** the test certificate.
7. Send a test message from the contact form: you should land on the thank-you page and get the notification email.

## Costs

| Item | Cost |
|---|---|
| Hosting (Netlify Free: 300 credits/month) | ₹0 |
| Certificate storage (Netlify Blobs, included) | ₹0 |
| Certificate functions (around 20 issued a year plus verification scans) | ₹0, a tiny fraction of the free credits |
| HTTPS certificate | ₹0 (Netlify, automatic) |
| Domain renewal (GoDaddy) | unchanged, yearly |

**Caution:** the Free plan is a hard limit. If a month's credits run out, Netlify pauses the site until the next month.
Normal traffic for this site is far below the limit. After launch, check **Team → Billing → Usage** once in a while.
If it ever gets close, the Personal plan costs $9/month.

Why not a separate database such as Supabase? Its free projects pause after about a week without activity, so an employer
scanning a QR code months later could hit an error. Netlify Blobs never pauses and needs no extra account.

## Backups

Every few months, click **Export backup (JSON)** on the admin page and keep the file somewhere safe (it contains students' emails, so treat it as private).
Issued PDFs can be re-downloaded from the admin list at any time.
