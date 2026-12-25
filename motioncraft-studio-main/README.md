# MotionCraft Studio

## GitHub Pages

The public website is deployed to https://omnitridentai.github.io/Omni-Trident-AI/.
Every push to `main` runs `.github/workflows/github-pages.yml`, installs this folder's dependencies, and runs `node scripts/build-pages.mjs`.
That build prerenders all 27 site pages into `dist/client`, with repository-prefixed navigation and asset URLs. Only static files are published; no server or secrets are deployed.
GitHub repository Settings → Pages must use **GitHub Actions** as its source. Deployment progress appears in the repository's Actions tab.

This folder is now the main OmniTridentAi website. The parent folder's default dev/build/start commands delegate here. The previous Next.js implementation remains in the parent as a reference.

## Integrated changes

- Refined the closing CTA with direct email/phone links and a light enquiry card, visible on all screen sizes. The form supports an inline message review before opening an email draft. The footer groups navigation and contact details around a static, always-visible wordmark. In-page scroll offsets use Lenis's built-in CSS scroll-margin handling.

- Typography uses Montserrat for headings and Inter for reading, with 18px body text (17px on phones), 15px desktop navigation and 16px form inputs. Small labels have a consistent readable scale and supporting text has stronger contrast. Compact architecture/sector scenes use native swipe rails; Work cards grow with their content. The mobile menu scrolls within the available screen height, including landscape layouts.

- Selected work replaces the homepage solution list. The five work records and original screenshots come from the previous OmniTrident portfolio. Desktop scrolling blends continuously between mounted cards; compact screens and reduced-motion preferences use a keyboard-accessible horizontal rail. Screenshots appear uncropped within browser frames with tabs and address bars.
- Work has a separate listing and five detail pages. Architecture, Sectors, Approach and Perspectives each have an overview page; all four sector menu entries have detail pages. Existing capability, article and legacy project URLs remain available. All routes are included in the static build.

- Replaced only the hero artwork/layout with the seamless blue/navy architectural scene from the previous site, adapted to this project's Motion animations and preloader timing.
- Preserved the original preloader, cursor, marquee, manifesto, pinned architecture, horizontal sector scroll, approach/values, and visual system. The five source projects now replace the solution list; three capability detail links remain in their own section.
- Added grouped navigation dropdowns, a perspectives section and three articles, three capability detail pages, a consultation page, a validated email-draft/download form, and direct contact/social links.
- The hero is fixed to its navy treatment; the light-mode toggle and custom yellow cursor are disabled. Positioning copy is justified, and section 04's decorative numbers are inset from the card edges. The remaining section colors retain their original appearance.
- Existing database, migrations, Supabase integration, and Lovable configuration were not edited. The router's generated tree is produced by TanStack's build tooling.

## Local commands

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 3000
npm run build
npm start
npm run typecheck
npm test
npm run test:smoke
```

`npm run build` retains Lovable's original Cloudflare build target. `npm start` / `npm run preview` use a small local launcher: when needed, it builds with Nitro's Node preset, then serves the built output on loopback port 3000. This avoids the supplied Vite preview command's missing SSR output path on Windows. The Cloudflare/Lovable deployment configuration remains unchanged.

Browser checks require Playwright and Microsoft Edge. The script also locates the bundled desktop Playwright runtime when available. Use `TEST_URL` to check a different local URL.

The latest Work update passes the production Pages build, TypeScript, 12 routing tests and ESLint for changed application files. Interactive browser checks covered desktop navigation and sector dropdowns, scroll transitions, Work listing/detail links, complete screenshots, and 320px/390px mobile layouts. The browser-check script also covers the retained homepage sections and email draft/download flow. The full-repository lint command has pre-existing errors in untouched components and Supabase files; those files were preserved.

The contact form prepares a local email draft and downloadable enquiry; it does not send to a backend. No email was sent during verification.

---

According to this brand book make a crazy animation IT company website. The site should not look like its vibe coded. The website should shine so that people will feel like "Damn if website is  so awesome then company will be very good ", the loading and landing page should amaze the poeple

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/937e161c-a50b-48ea-b751-f51571d6785c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

