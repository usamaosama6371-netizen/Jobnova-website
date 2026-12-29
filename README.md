# Jobnova — Jobs Worldwide (Website)

Verified jobs with salary, work permit & official apply links. **No fake jobs. No agent fees.**
Brand: navy `#0A1F44` / orange `#FF7A00`. Mobile-first, light 2D animation only, **no 3D**, fast loading first.

- YouTube: https://www.youtube.com/@JobnovaJobs
- Facebook: https://www.facebook.com/profile.php?id=61598262268734
- No Instagram / personal account links anywhere (by design — add the Jobnova Instagram only when its handle is confirmed).

## Status
Built locally and verified (build ✅, preview ✅, search/filter/modal tested ✅).
**Not deployed yet.** The 6 job cards are clearly labelled **SAMPLE** (Sample Company, sample salaries, Apply disabled) — replace them with real verified jobs before promoting the site.

## Run locally
```bash
npm install
npm run dev        # development
npm run build      # production build -> dist/
npm run preview    # preview the built site on http://localhost:4173
```

## How to add a daily job (1 file)
1. Open **`src/data/jobs.js`** — this is the only file you edit.
2. Copy one job object, paste it at the **top** of the `jobs` array.
3. Fill in the real details: title, company, city, country, flag, category, type,
   salary, work permit info, deadline, description, requirements.
4. Set `sample: false` and put the employer's **official** apply URL in `applyUrl`
   (the Apply button then links straight to the employer; sample jobs keep Apply disabled).
5. `npm run build`, then redeploy `dist/` (see below).

Jobnova rules for every listing: verified from the employer's official source only;
salary + work permit + deadline always shown; scam warning stays; never charge job seekers.

## Deploy free (pick one — no Replit needed)
The build uses relative paths (`base: './'`) and hash routes (`#/about` etc.),
so `dist/` works as-is on any static host, including subpaths.

### Option A — Cloudflare Pages (recommended, free, fast)
1. Push this folder to a GitHub repo (or use “Upload assets” direct upload).
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
3. Build command: `npm run build` · Output directory: `dist`.
4. Deploy. You get a free `*.pages.dev` address; add a custom domain later in the same project.

### Option B — GitHub Pages (free)
1. Push this folder to a GitHub repo.
2. Either commit the built `dist/` and set Settings → Pages → deploy from branch/folder,
   or add a GitHub Actions workflow that runs `npm ci && npm run build` and publishes `dist/`.
3. Site appears at `https://<user>.github.io/<repo>/`.

### Option C — Netlify Drop (quickest test)
Drag the `dist/` folder onto https://app.netlify.com/drop — instant free URL.

## Custom domain + AdSense (later)
- Buy a domain (e.g. jobnova… .com) only when ready — **not bought yet**.
- Point it at Cloudflare Pages/GitHub Pages (free SSL included).
- AdSense practically requires your own domain; the About / Contact / Privacy Policy /
  Disclaimer pages are already included (`#/about`, `#/contact`, `#/privacy`, `#/disclaimer`)
  with honest, no-fake-claims text. Add real daily job content first, then apply.

## Premium upgrade (2026-12-29)
Advanced-JS branded redesign (still no 3D, fast, `prefers-reduced-motion` respected):
aurora animated hero with GSAP word-reveal headline, floating glass job chips, live
counters, search autocomplete + trending chips, country marquee, trust strip.
Framer Motion staggered/tilt/shine job cards, spring modal, toasts, back-to-top,
scroll-reveal sections, shrinking glass header. Interactive: save/bookmark jobs
(localStorage + header count + Saved-only filter), sort (newest/salary/deadline),
minimum-salary slider, share (Web Share/clipboard), recently viewed, skeleton
shimmer on filter change, deadline countdown, FAQ accordion (honest answers, no
fake testimonials). Jobs data gained `salaryMin/salaryMax/postedDaysAgo/
deadlineInDays/badges` fields for sorting/filtering/countdown.

## What's inside
- `src/data/jobs.js` — all jobs + countries (edit this daily)
- `src/App.jsx` — whole UI: glass header, aurora hero + autocomplete search/filters,
  Latest Jobs grid, job detail modal (description, requirements, scam warning, Apply),
  Countries, How it works, scam banner, job-alerts box (email stored in browser
  localStorage only + phone-notification permission button; no backend yet),
  About/Contact/Privacy/Disclaimer pages, footer with YouTube + Facebook.
- `public/` — logo.webp (11 KB), favicon + PWA icons from the Jobnova logo, og-image.jpg.
- PWA: installable, offline app-shell caching (vite-plugin-pwa/Workbox), manifest included.
  Real push sending needs a small backend + VAPID keys later (web-push is in the toolkit).
- SEO: title/meta/keywords/OpenGraph in `index.html`; per-page titles for info pages.

## Performance (verified build)
- `dist/` total ≈ 884 KB including Brotli/gzip copies and PWA service worker.
- First-load JS ≈ 119 KB Brotli (React 54.6 + Framer Motion 47.2 + app 17.2), CSS ≈ 8.1 KB Brotli; GSAP (23.9 KB Brotli) is lazy-loaded after first paint.
- GSAP + Framer Motion (2D only, code-split), system fonts, WebP logo, lazy footer image.
- Screenshots: `screenshot-home-mobile.png`, `screenshot-home-desktop.png`,
  `screenshot-job-detail-mobile.png`.
