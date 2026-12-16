# Hosting Cultural Bridge Global on Hostinger

This project includes a React + Vite frontend (`dist/`), an Express + Drizzle ORM backend (`dist-server/server.js`), PostgreSQL database schema (`src/db/schema.ts`), and Firebase Google Sign-In for the Admin Portal (`/admin`).

Choose the guide matching your Hostinger plan:

---

## Option A: Hostinger Node.js Web App / Cloud Hosting (Recommended)

Use this option if your Hostinger plan includes **Node.js Web Apps** in hPanel.

1. **Upload the project** (via GitHub repository or ZIP upload without `node_modules`).
2. **Set build settings in hPanel → Websites → Node.js App:**
   - **Node.js version:** `24.x` (`>=24.12.0`, required by `@firebase/ai`)
   - **Install command:** `npm install`
   - **Build command:** `npm run build:hostinger`
   - **Start command:** `npm run start:hostinger`
   - **Entry file (if asked):** `dist-server/server.js`
3. **Create a PostgreSQL database** (either on your Hostinger Cloud/VPS database or an external managed PostgreSQL provider such as Neon, Supabase, or Google Cloud SQL).
4. **Add Environment Variables in hPanel** (matching `.env.hostinger.example`):
   - `NODE_ENV=production`
   - `PORT=3000` (or the port assigned by Hostinger)
   - `APP_URL=https://culturalbridgeglobal.com`
   - `INITIAL_ADMIN_EMAIL=chhavi.bhardwaj880@gmail.com`
   - `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`
   - `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (for schema setup)
5. **Apply the database schema once** via SSH terminal:
   ```bash
   npm run db:push
   ```
   The initial categories, editorial articles, media items, services, and site settings seed automatically on the first `/api/*` request.
6. **Verify health:** Open `https://culturalbridgeglobal.com/api/health` and confirm it returns `{"status":"ok",...}`.

---

## Option B: Hostinger VPS (Ubuntu + PM2 + Nginx + SSL)

Use this option for full control on a Hostinger KVM VPS.

```bash
# 1. Install dependencies & build production bundle
npm install
npm run build:hostinger

# 2. Configure environment variables
cp .env.hostinger.example .env
nano .env   # Fill in your PostgreSQL credentials and domain

# 3. Push Drizzle PostgreSQL schema
npm run db:push

# 4. Start with PM2 using the included ecosystem.config.cjs
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Then configure Nginx using the included `nginx.hostinger.conf`:

```bash
sudo cp nginx.hostinger.conf /etc/nginx/sites-available/culturalbridgeglobal.com
sudo ln -s /etc/nginx/sites-available/culturalbridgeglobal.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d culturalbridgeglobal.com -d www.culturalbridgeglobal.com
```

---

## Option C: Hostinger Shared Web Hosting (`public_html/` Static Only)

Shared PHP/HTML hosting plans **cannot run Node.js or PostgreSQL servers**. You can still upload the built frontend files:

1. Run `npm run build` locally.
2. Upload the **contents inside `dist/`** (including the hidden `.htaccess` file, `robots.txt`, `index.html`, `assets/`, and `src/assets/`) directly into `public_html/`.
3. **Important:** On static-only hosting, live database articles, contact enquiry storage, newsletter signups, and the `/admin` portal require connecting to a hosted Node.js backend (`Option A` or `Option B`).

---

## Required One-Time Step for Admin Login on Your Live Domain

Open **Firebase Console → Authentication → Settings → Authorized domains** and add:
- `culturalbridgeglobal.com`
- `www.culturalbridgeglobal.com`

Without this step, Google Sign-In on `/admin` will be blocked by Firebase for security reasons.
