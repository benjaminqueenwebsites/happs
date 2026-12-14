# Happ's Luncheonette — Website & Owner CMS

Starter public website and owner Content Management System (CMS). Review all business details, prices, images, and security configuration before publishing. for **Happ's Luncheonette** (1862 Frankford Ave, Philadelphia, PA 19125).

## Architecture Overview

- **Public Website (`public/`)**: Pure HTML5, CSS3, and Vanilla JavaScript (`index.html`, `menu.html`, `visit.html`). Zero frontend build process required.
- **Owner CMS (`public/admin/`)**: Separate authenticated dashboard at `/admin` allowing the restaurant owner to manage business info, hours, menu items, prices, specials/promotions, photos, family history, pages, SEO settings, draft previews, and live publishing without touching code, GitHub, or Cloudflare.
- **Backend (`functions/` + `lib/`)**: Cloudflare Pages Functions with cookie-based server sessions, PBKDF2-SHA256 password hashing, same-origin CSRF checks, and per-business tenant isolation.
- **Database**: Cloudflare D1 (`migrations/`).
- **Image Storage**: Cloudflare R2 (`MEDIA_BUCKET`) served via `/media/*`.

---

## Project Structure

```text
happs/
├── package.json
├── wrangler.toml
├── README.md
├── migrations/
│   ├── 0001_initial_schema.sql
│   └── 0002_seed_happs.sql
├── scripts/
│   └── create-owner.mjs
├── lib/
│   ├── auth.js
│   ├── crypto.js
│   ├── db.js
│   ├── defaults.js
│   └── http.js
├── functions/
│   ├── media/[[key]].js
│   └── api/
│       ├── public/site.js
│       ├── auth/{bootstrap,login,logout,me}.js
│       └── admin/{content,dashboard,media,media-replace,promotions,publish}.js
│       └── admin/menu/{categories,categories-reorder,items,items-reorder}.js
└── public/
    ├── _routes.json
    ├── index.html
    ├── menu.html
    ├── visit.html
    ├── admin/{index,login,dashboard}.html
    └── assets/
        ├── css/{style.css,admin.css}
        ├── js/{main.js,menu.js,visit.js,auth.js,admin.js}
        └── images/{happs-logo.svg,README-IMAGES.txt}
```

---

## Required Software (Mac)

1. **Node.js 18+** (or 20+/22+) — check with `node -v`
2. **Git** — check with `git --version`
3. **Cloudflare account** (with Pages, D1, and R2 enabled)

---

## 1. Local Setup & Testing (Mac Terminal)

1. Navigate into your project folder and install Wrangler:
   ```bash
   cd happs
   npm install
   ```
2. Place your official Happ's logo image in `public/assets/images/` (or upload it later via `/admin` -> Photos & Media).
3. Apply database migrations to your local D1 emulator:
   ```bash
   npm run db:migrate:local
   ```
4. Create a local owner login account:
   ```bash
   node scripts/create-owner.mjs \
     --email "owner@example.com" \
     --name "Happ Family" \
     --password "ChooseAStrongPassword123!" \
     --business happs \
     --local
   ```
5. Start the local Cloudflare Pages dev server:
   ```bash
   npm run dev
   ```
6. Open in your browser:
   - Public site: `http://localhost:8788/`
   - Owner CMS: `http://localhost:8788/admin`

---

## 2. Create Cloudflare D1 & R2 Resources

Log in to Wrangler from Terminal:
```bash
npx wrangler login
```

1. **Create the D1 Database**:
   ```bash
   npx wrangler d1 create happs-cms-db
   ```
   Copy the `database_id` printed in Terminal and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` inside `wrangler.toml. The placeholder ID is for local development only; remote D1 commands will not work until you replace it.

2. **Create the R2 Bucket**:
   ```bash
   npx wrangler r2 bucket create happs-cms-media
   ```

3. **Apply Migrations to Production D1**:
   ```bash
   npx wrangler d1 migrations apply happs-cms-db --remote
   ```

4. **Create the Production Owner Account**:
   ```bash
   node scripts/create-owner.mjs \
     --email "owner@example.com" \
     --name "Happ Family" \
     --password "ChooseAStrongProductionPassword123!" \
     --business happs \
     --remote
   ```
   *(Optional alternative: if you prefer creating the first owner through the browser on `/admin/login.html`, add an encrypted environment variable named `SETUP_SECRET` with at least 16 random characters in Cloudflare Pages -> Settings -> Environment Variables, use the First-Time Setup accordion once, and then delete `SETUP_SECRET`.)*

---

## 3. Push to GitHub & Deploy on Cloudflare Pages

1. After reviewing and testing the files, commit and push them to your existing GitHub repository:
   ```bash
   git add .
   git commit -m "Initial Happ's Luncheonette website and owner CMS"
   git push -u origin main
   ```
2. In **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**:
   - Select your repository.
   - **Framework preset**: `None`
   - **Build command**: *(leave blank)*
   - **Build output directory**: `public`
3. After the initial deployment, go to **Pages Project -> Settings -> Functions -> Bindings** (or confirm `wrangler.toml` bindings) and verify:
   - **D1 database binding**: Variable name `DB` -> `happs-cms-db`
   - **R2 bucket binding**: Variable name `MEDIA_BUCKET` -> `happs-cms-media`
4. Trigger a redeploy if bindings were added after the first build.

---

## 4. Accessing the CMS & Publishing Workflow

- **Owner CMS URL**: `https://your-domain.com/admin`
- Edits made in any CMS section are saved as **Drafts** (`Save Draft`).
- Click **Preview Draft** (`/?preview=1`) to review unpublished changes across Home, Menu, and Visit before customers see them.
- Click **Publish Live** to update the public website immediately with zero GitHub commits or redeployments.
- Previous published versions can be restored into your Draft from **Publishing & History**.

---

## Multi-Business Expansion Notes

Every database table (`users`, `sessions`, `site_documents`, `site_revisions`, `menu_categories`, `menu_items`, `promotions`, `media_assets`, `audit_logs`) is scoped by `business_id` and enforces tenant isolation server-side via the authenticated user's session. Adding a second business only requires inserting a new row into `businesses` (with a unique `slug` and optional `primary_domain`), running migrations/seed data for that business, and creating its owner user via `scripts/create-owner.mjs --business <slug>`.
