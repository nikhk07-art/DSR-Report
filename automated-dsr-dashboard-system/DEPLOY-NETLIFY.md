# Deploying the DSR Portal to Netlify

The project is Netlify-ready: `netlify.toml` + `@netlify/plugin-nextjs` are already
configured, so App Router pages, server components and every `/api/*` route run as
Netlify Functions.

---

## 1. Create a permanent database (5 minutes, free)

The sandbox database is temporary. Use a hosted Postgres so data is never lost.

**Neon (recommended)**

1. Sign up at <https://neon.tech> → **Create project** (region: closest to your team)
2. Copy the **Connection string** — it looks like
   `postgresql://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require`

Supabase, Railway or Amazon RDS work exactly the same way.

---

## 2. Push the code to GitHub

```bash
git init
git add .
git commit -m "DSR Portal"
git branch -M main
git remote add origin https://github.com/<you>/dsr-portal.git
git push -u origin main
```

---

## 3. Create the Netlify site

1. <https://app.netlify.com> → **Add new site → Import an existing project**
2. Pick your GitHub repo
3. Netlify reads `netlify.toml`, so leave the build settings as detected:
   - Build command: `npm run build`
   - Publish directory: `.next`
4. **Do not deploy yet** — add the environment variables first (next step)

---

## 4. Environment variables

**Site configuration → Environment variables → Add a variable**

| Key | Value | Required |
|---|---|---|
| `DATABASE_URL` | your Neon connection string | ✅ Yes |
| `SESSION_SECRET` | long random string — `openssl rand -hex 32` | ✅ Yes |
| `GOOGLE_SHEETS_WEBHOOK_URL` | your Apps Script `/exec` URL | Optional* |
| `GOOGLE_SHEETS_SECRET` | only if you set `SHARED_SECRET` in the script | Optional |

\* Optional because you can also set it in-app from the locked **Google Sheet** page;
it is then stored in the database.

Set them for **all deploy contexts** (Production, Deploy previews, Branch deploys).

---

## 5. Create the database tables

Run once from your machine, pointing at the hosted database:

```bash
DATABASE_URL="postgresql://…your Neon URL…" npx drizzle-kit push
```

This creates `employees`, `dsr_entries` and `app_settings`.
The 12 employee accounts seed themselves automatically on first page load.

---

## 6. Deploy

**Deploys → Trigger deploy → Deploy site.** First build takes ~2 minutes.

Verify:

- `https://<your-site>.netlify.app/api/health` → `{"ok":true}`
- `https://<your-site>.netlify.app/login` → the login page
- Sign in as **Shradha Bayas** (PIN `1234`) → **Google Sheet** → unlock with the vault
  password → **⚡ Test connection**

---

## 7. After going live

1. **Change the vault password** — Google Sheet page → 🔑 Change vault password
2. **Change admin PINs** (defaults are `1234` / `9999`):
   ```sql
   UPDATE employees SET pin = '<new-pin>' WHERE slug = 'shradha-bayas';
   UPDATE employees SET pin = '<new-pin>' WHERE slug = 'management';
   ```
3. **Custom domain** — Domain management → Add domain (e.g. `dsr.yourcompany.com`);
   HTTPS is issued automatically
4. **Restore old data** — Google Sheet page → **⬇ Restore data from Sheet** pulls every
   historical DSR out of `All_DSR_Master` into the new database

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails on `pg` | Already handled by `serverExternalPackages` + `external_node_modules` |
| `DATABASE_URL is required` | Variable missing in Netlify, or not enabled for that deploy context |
| SSL / self-signed certificate error | Append `?sslmode=require` to the connection string |
| Login works but data is empty | Run `npx drizzle-kit push`, then use **Restore data from Sheet** |
| Sheet sync fails | Re-deploy the Apps Script as **Execute as: Me**, **Access: Anyone** |
