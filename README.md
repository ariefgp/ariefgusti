# Arief Gusti — personal portfolio

An Astro static website with a draggable Three.js portrait credential, résumé-based work history, and Markdown blog. The direction is “From roadmap to runtime”: warm paper, editorial typography, and a hanging photo badge inspired by the reference's interactive lanyard.

## Develop and verify

Use Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Run browser regression tests with `npx playwright install chromium` followed by `npm test`. To reuse an installed Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable. Tests start their own preview on port 4322 and cover dragging, spring return, keyboard controls, reduced motion, and static fallbacks.

`npm run build` produces the deployable static site in `dist/`. No database or application server is required in production.

## Make it yours

- Edit the introduction and hero in `src/pages/index.astro`.
- Edit the badge layout and fallback in `src/components/Lanyard.astro`, and the Three.js scene, card faces, and movement in `src/scripts/lanyard.ts`. The badge uses the original portrait in `public/images/arief-gusti.webp`.
- Update the experience array in `src/pages/work.astro`. Its nine entries preserve the supplied résumé's dates, including concurrent roles. No private contact details or copy of the résumé are published.
- Add Markdown posts in `src/content/blog/`. Each post needs `title`, `description`, `date`, `category`, and `readingTime` frontmatter. Set `sample: false` for your real writing; sample labels default to on.
- Replace or remove the starter posts and sample-content notices on the homepage and blog index before launch.
- Update colors, typography, spacing, and responsive layouts in `src/styles/global.css`.
- Add verified contact details or social links when available. The template intentionally does not invent them.

The lanyard uses a damped spring model with straps following the badge attachment, not a rigid-body rope simulation. Drag and release to swing; use the turn/reset buttons or focus the badge and use arrows, Enter, and Escape. Rendering stops at rest or offscreen. Reduced motion removes the entrance swing, animated flip, and spring return. Touch scrolling remains available outside the badge. A static photo credential remains when JavaScript or WebGL is unavailable.

Fonts currently load from Google Fonts with local serif/sans-serif fallbacks. Blog filtering uses a small client-side script. Navigation, work history, and article reading work without JavaScript. Three.js adds a substantial homepage JavaScript bundle; work and blog pages do not import the scene.

## Writing desk (blog editor)

Open `/admin/` to write, preview, and publish articles. Each article is saved as its own Markdown file in `src/content/blog/<slug>.md` with the frontmatter the blog needs. Publishing commits that file to GitHub, and Cloudflare Pages rebuilds the site from the commit.

Sign-in uses GitHub through the Cloudflare Pages Functions in `functions/api/`. Only GitHub accounts with write access to the repository can publish.

To set it up on Cloudflare Pages:

1. This project lives at `ariefgp/ariefgusti` on GitHub (or change `backend.repo` in `public/admin/config.yml`).
2. Create a Cloudflare Pages project from that repository: build command `npm run build`, output directory `dist`.
3. Create a GitHub OAuth app (GitHub → Settings → Developer settings → OAuth Apps). Homepage URL: your site URL. Callback URL: `https://<your-domain>/api/callback`.
4. In the Pages project settings, add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (encrypt the secret), then redeploy.

To write locally without GitHub, run `npx decap-server` alongside `npm run dev`, open `http://localhost:4321/admin/`, and click Login; files are written straight to this checkout.

Before public launch, set your final domain in Astro's `site` configuration and add canonical URLs, a sitemap, and a social sharing image appropriate for that domain.
