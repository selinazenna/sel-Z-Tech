# Sel-Z-Tech — Website

**Technology. Creativity. Possibilities.**

The official website of Sel-Z-Tech: a creative technology studio site with live interactive pink particle waves, an animated logo, a full services catalogue, a portfolio, a Creative Playground (3D mug designer, postcard designer, mini poster studio, avatar creator, plus T-shirt, clear water bottle and pen designers), **merch requests** (visitors send a design with their contact details, no account needed), a private **admin dashboard** (merch requests, announcements, portfolio projects) and a working project-inquiry form.

---

## 1. Tech overview

| Area | Choice |
|---|---|
| Architecture | Static multi-page site — plain HTML, CSS and JavaScript ES modules. **No build step and no Node.js required.** |
| 3D / particles | [Three.js](https://threejs.org) r160 with custom GLSL shaders, loaded from the jsDelivr CDN through an import map |
| Fonts | Google Fonts: **Bodoni Moda** (display) + **Jost** (body); extra design fonts on the Playground page |
| Backend | [Supabase](https://supabase.com) free plan: admin login, merch requests, announcements and projects in Postgres + storage, protected by Row Level Security (see section 12) |
| Contact form | **Netlify Forms** by default (storage, email notifications, spam filtering), or any form service endpoint (e.g. Formspree) via `js/config.js` |
| Hosting | Netlify (recommended; `netlify.toml` included) or any static host |

Why static? The site needs no server code, so it stays fast and secure, deploys straight from GitHub and is easy to maintain. Heavy parts (Three.js and the playground tools) load lazily, only when they're needed.

## 2. Project structure

```
Sel-Z-tech/
├─ public/                    ← the website (this folder is what gets deployed)
│  ├─ index.html              Home
│  ├─ about.html              About Us
│  ├─ services.html           Services
│  ├─ work.html               Our Work / Portfolio
│  ├─ playground.html         Creative Playground
│  ├─ contact.html            Contact & project inquiry form (Netlify form)
│  ├─ admin.html              Super admin dashboard
│  ├─ thank-you.html          No-JavaScript form confirmation page
│  ├─ 404.html                Not-found page
│  ├─ robots.txt, sitemap.xml
│  ├─ css/style.css           Design system (colours, type, components)
│  ├─ assets/img/             Logo, Z favicon set, Open Graph image
│  ├─ assets/brand-source/    Original logo + particle-wave reference (source files)
│  └─ js/
│     ├─ config.js            ★ Contact details, phone/WhatsApp, social links, form settings
│     ├─ main.js              Header, footer, animated logo, cursor, scroll reveals
│     ├─ waves.js             Signature particle waves (helix / ribbon / field)
│     ├─ hero3d.js            Home hero: interactive particle helix
│     ├─ data/services.js     ★ Service catalogue (edit text here)
│     ├─ data/projects.js     ★ Portfolio entries (add real projects here)
│     ├─ backend.js           Accounts & data layer (Supabase, or demo mode)
│     ├─ auth-ui.js (admin sign-in), admin.js, merch-ui.js, announcements.js
│     ├─ home.js, about.js, services.js, work.js, contact.js, playground.js
│     └─ playground/          editor engine, product3d (mug/bottle/pen), tshirt, postcard/poster, avatar
├─ supabase/schema.sql        Database tables, security policies and storage buckets
├─ netlify.toml               Netlify settings (publish = "public")
├─ serve.ps1                  Local preview server for Windows (no Node needed)
└─ README.md
```

## 3. Run it locally

ES modules don't work when you double-click an `.html` file, so use a small local server.

**Windows (no installs needed):**

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Then open <http://localhost:5173>. Press `Ctrl+C` to stop.

**If you have Node.js or Python instead:**

```powershell
npx serve public
```

```powershell
python -m http.server 5173 --directory public
```

> When you preview locally, the inquiry form shows its friendly error message ("we couldn't send your inquiry…" with an email link), because Netlify Forms only exists on Netlify. After deployment it submits for real.

## 4. Configuration — `public/js/config.js`

| Setting | What it does |
|---|---|
| `email` | Official email (`selztech5@gmail.com`) used across the site |
| `phone` | e.g. `"+254700000000"`. Empty = the phone option stays hidden |
| `whatsapp` | Digits only, international format, e.g. `"254700000000"`. Empty = hidden |
| `social.instagram`, `linkedin`, `facebook`, `x`, `tiktok`, `youtube`, `github` | Full profile URLs. Empty ones are hidden |
| `formName` | Netlify form name (must stay `project-inquiry` unless you also rename it in `contact.html`) |
| `formEndpoint` | Optional. Only for hosts **without** Netlify Forms — see section 6 |
| `supabaseUrl`, `supabaseAnonKey` | Your Supabase project URL and **anon (public)** key — see section 12. Never put the `service_role` key here |

No phone numbers or social accounts were invented. Everything stays hidden until you fill it in.

## 5. Push to GitHub

Git is installed. Set your name and email once (`git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`), then, in this folder:

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Sel-Z-Tech website"
```

Create an **empty** repository on GitHub (no README), then:

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
```

```powershell
git push -u origin main
```

`.gitignore` already excludes OS clutter and any `.env` files. The project contains **no API keys or secrets**.

## 6. Contact form — setup

### Option A — Netlify Forms (recommended, no code changes)

1. On [Netlify](https://app.netlify.com): **Add new site → Import an existing project → GitHub**, then pick the repo. Build settings come from `netlify.toml` (publish directory `public`, no build command).
2. Deploy. Netlify detects the `project-inquiry` form automatically.
   *(If forms don't appear: **Site configuration → Forms → Enable form detection**, then redeploy.)*
3. **Email notifications to selztech5@gmail.com:** Site configuration → Forms → Form notifications → **Add notification → Email notification** → form `project-inquiry` → email `selztech5@gmail.com`.
4. Submissions, including file attachments (max 8 MB), are stored in the Netlify dashboard under **Forms**.
5. Spam protection is already in place: a hidden honeypot field (`bot-field`) plus Netlify's built-in spam filtering. You can optionally add reCAPTCHA under Netlify Forms settings.

No environment variables or API keys are needed for this option.

### Option B — another host (e.g. GitHub Pages) + a form service

GitHub Pages can't receive form submissions, so you'd use a form service such as [Formspree](https://formspree.io):

1. Create a form on Formspree that sends to `selztech5@gmail.com`.
2. Copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`) into `formEndpoint` in `public/js/config.js`.
3. Commit and push. The form now posts to that service, which stores submissions and emails you.

The endpoint URL is public by design. It is **not** a secret key.

> GitHub Pages note: the site uses root paths like `/about`. Deploy it as a user/organisation site (`username.github.io`) or with a custom domain, not under a `/repo-name/` sub-path.

## 7. Automatic deployment

On Netlify, every `git push` to `main` redeploys the site automatically, and pull requests get preview URLs.

## 8. Custom domain (later)

1. Netlify → **Domain management → Add a domain** → enter e.g. `selztech.com`.
2. Point your DNS at Netlify (use Netlify DNS, or add the records it shows: an `A` record for the apex and a `CNAME` for `www`).
3. HTTPS is issued automatically.
4. Replace `https://sel-z-tech.netlify.app` with your real domain in `public/sitemap.xml` and `public/robots.txt`. That URL is only a placeholder.

## 9. Adding real portfolio projects

**Easiest:** open your admin dashboard → **Projects** → add the name, category, description, link and a screenshot. It appears on Our Work straight away.

**Or in code**, edit `public/js/data/projects.js`:

```js
{
  id: "client-site", title: "Client Website", category: "Websites",
  status: "live",                       // "live" | "in-progress" | "concept"
  description: "What it is and the result.",
  tech: ["HTML", "CSS"],
  link: "https://example.com",          // leave "" if there's no public link
  image: "/assets/work/client-site.jpg" // put the screenshot in public/assets/work/
}
```

Entries marked `concept` are **sample concepts** and are labelled that way on the site. Replace them with real work as it comes in. Set `featured: true` to show a project on the home page.

## 10. Brand & design notes

- **Colours:** burgundy dominant (deep wine `#1f0610` background, `#800020` accent); pink `#f2a9bb` / `#ff6aa8` creative accents; neon gold `#ffc93c` / `#ffe27a`; champagne `#f7e7ce` text; copper `#c27a4f` from the logo. The CSS variables are still named `--navy-*` but hold the burgundy shades. `dev/palette-tools/` has the scripts used to try light-brown and cream versions.
- **Logo:** `assets/img/logo.png` is the original artwork with its navy background made transparent (nothing redrawn). The animation reveals the original pixels through masks: the Z "draws itself", SEL and TECH fade in, then the untouched logo stays on screen with a subtle gold shimmer. `logo-z.png` (the original Z) is used for the favicon and small marks.
- **Particle waves:** GPU shaders with 30k particles on desktop and about 11k on mobile. They react to the cursor or touch, ripple on click or tap, drift gently when idle and reform smoothly. They pause when off-screen and render a still frame for users who prefer reduced motion.
- **Accessibility:** skip link, keyboard-friendly navigation and tabs, visible focus rings, labelled form fields, reduced-motion support, and a native cursor that is never hidden.

## 11. Browser support & fallbacks

This works in current Chrome, Edge, Firefox and Safari on desktop, Android and iOS. Without WebGL, the waves fall back to a soft CSS glow and the 3D designers (mug, bottle, pen) show a friendly message; the 2D playground tools still work.

## 12. Admin dashboard, merch requests & announcements

**Visitors never create accounts.** Every designer and every download is free and open. When someone likes their design, they tap **Request as merch** and fill in their name, email, optional phone/WhatsApp, quantity, size and notes. The request and a PNG of the design go straight to your dashboard. Spam protection: hidden honeypot field, one request per minute per browser, and database checks on every field.

**You are the only account (the admin).** Your dashboard at `/admin` has:
- **Merch requests:** the design image (open or download it), the sender's name, email (click to reply) and phone, product, quantity, size and notes. There's also a status selector (New → In review → Quoted → In production → Completed / Cancelled), delete, and CSV export.
- **Announcements:** six styles (Black Friday, Cyber deal, Holiday, Launch, Pink promo, Gold luxe), a live preview, optional start/end dates and a show/hide toggle. Active announcements appear as a large showcase on the home page and a small dismissible ribbon on other pages.
- **Projects:** add portfolio projects (with a screenshot) to Our Work.
- Change password and sign out.

**How to open it** (it isn't linked anywhere for visitors):
- **Computer:** press **Alt + Shift + A** on any page.
- **Phone:** press and hold the footer logo for 2 seconds.
- Or go to `yoursite/admin`.

When you're signed in, an **Admin** button also appears in the header (only for you).

### Supabase setup (already done for this project)
1. A Supabase project (free plan) was created, and `supabase/schema.sql` was run in **SQL Editor**. The file is safe to re-run.
2. The **Project URL** and **anon public** key are in `public/js/config.js`. The anon key is public by design; the database rules (RLS) protect the data. **Never** put the `service_role` / secret key in the website.
3. **Authentication → URL Configuration:** Site URL `http://localhost:5173`. Redirect URLs: `http://localhost:5173/admin`. When the site goes live, change the Site URL to the live address and add `https://YOUR-SITE/admin`.
4. **Your admin account:** create it in **Authentication → Users → Add user** (or use an existing user), then run:
   ```sql
   update public.profiles set role = 'admin' where email = 'YOUR-ADMIN-EMAIL';
   ```
5. **Authentication → Sign In / Providers → turn off "Allow new users to sign up"**, so nobody else can create an account.

**Security:** visitors can only *add* a merch request (they can't read, change or delete any). Only the admin can read requests, change their status, publish announcements or edit projects. This is enforced by the database, not by hiding the page. `/admin` is excluded from search engines.

**Free plan note:** Supabase pauses a free project after about a week with no activity. If that happens, open the Supabase dashboard and click **Restore**; no data is lost.