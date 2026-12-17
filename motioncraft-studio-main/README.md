# MotionCraft Studio

## GitHub Pages

The public website is deployed to https://omnitridentai.github.io/Omni-Trident-AI/.
Every push to `main` runs `.github/workflows/github-pages.yml`, installs this folder's dependencies, and runs `node scripts/build-pages.mjs`.
That build prerenders all eight pages into `dist/client`, with repository-prefixed navigation and asset URLs. Only static files are published; no server or secrets are deployed.
GitHub repository Settings → Pages must use **GitHub Actions** as its source. Deployment progress appears in the repository's Actions tab.

This folder is now the main OmniTridentAi website. The parent folder's default dev/build/start commands delegate here. The previous Next.js implementation remains in the parent as a reference.

## Integrated changes

- Replaced only the hero artwork/layout with the seamless blue/navy architectural scene from the previous site, adapted to this project's Motion animations and preloader timing.
- Preserved the original preloader, cursor, marquee, manifesto, pinned architecture, horizontal sector scroll, approach/values, and visual system. The original six solution rows remain; three capability links were appended.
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

Build, TypeScript, the original routing test, and 67 browser checks pass. Browser checks cover retained original sections, the full-width hero, desktop dropdowns, fixed navy hero, 320–1440px widths, mobile navigation, all seven added routes, a missing-solution 404, and the email draft/download flow. Changed application files and added scripts pass ESLint. The full-repository lint command still reports pre-existing formatting errors in untouched components and Supabase files; those files were preserved.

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

