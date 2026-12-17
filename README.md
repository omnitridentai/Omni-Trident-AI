# OmniTridentAi — Ideas to Impact

The main website is now in [`motioncraft-studio-main`](./motioncraft-studio-main). Root `npm run dev`, `npm run build`, and `npm start` delegate to that project. See its README for the merged implementation. The Next.js code described below remains as the previous design/reference; `npm run dev:previous` runs it on port 3003.

Brand-led enterprise website built in the supplied brand-book folder. The existing `D:/Omni Trident Ai Website` project is unchanged.

## Run

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000. Production: `npm run build`, then `npm start`.

## Stack and behavior

- Next.js 16 App Router, React 19, GSAP 3.15 and ScrollTrigger: the HAMS Group stack, with exact dependency versions recorded in the lockfile.
- HAMS Group's custom requestAnimationFrame smooth-scroll component reused directly. Desktop wheel scrolling uses the same easing; touch, keyboard, nested form controls, and reduced-motion preferences retain native behavior.
- Cinematic clip reveals, staggered entrances, scroll-scrubbed reading, hero parallax, SVG path drawing, process progress, floating capability illustrations, magnetic calls to action, and animated industry transitions.
- Static-generated solution and perspective pages, mobile navigation with keyboard trapping, industry tab keyboard navigation, local Inter font, reduced-motion support, and responsive layouts.

## Brand adherence

Source: `OmniTridentAi Brand Identity Book.pdf`, especially sections 11–15. The supplied PDF is eight pages; sections 13 and 14 contain the 3D art and website direction.

- HAMS Navy `#082D5B`, HAMS Gold `#D4AF37`, Cloud White `#F7F8FA`, Deep Slate `#17212B`, Cool Grey `#6B7C8F`.
- Dark-first editorial surfaces per the requested revision, with HAMS Navy/Gold, structural grids, and restrained architectural arcs. A sun/moon button switches to the light treatment; the preference persists locally.
- Inter digital typography, CamelCase `OmniTridentAi`, gold `Ai`, master signature and HAMS endorsement.
- The light header/footer mark comes from the supplied `LOGO OMNI TRIDENT-02.png`; the dark treatment uses the matching cloud-and-circuit SVG in white and gold. The original source files are preserved.
- Homepage art: `public/brand/sculpture-dark.webp` (new cinematic dark scene) and `public/brand/sculpture.webp` (light scene), generated using the built-in imagegen tool from the brand-book references. Art fills the entire hero and blends through layered atmosphere. It is a 3D-style rendered image animated through parallax, rather than a WebGL mesh.
- Exact final generation prompt is in `public/brand/image-generation.txt`.

## Navigation reference

REA was used to capture Stripe's live page, DOM, accessibility hierarchy, and controlled navigation actions. The observed reference uses a logo on the left, a horizontal set of chevron disclosure controls, and compact action buttons on the right. The implementation adapts that navigation language into OmniTridentAi's own grouped mega-menus, with floating panels, a moving caret, hover/click opening, arrow-key navigation, Escape dismissal, and a separate mobile menu. Reference capture scope and evidence IDs are recorded in `REA-NOTES.md`; this is an original implementation, not Stripe source code.

Contact details and social URLs are sourced from the existing HAMS Group company record. The contact form prepares an email draft after validation and offers a local text download; it does not claim to submit to a server. No invented performance metrics, client case-study results, or testimonials are included. Perspective articles are original editorial copy written for this website.

## Verification

`npm run build` validates all generated routes. `npm run test:smoke` runs browser checks when Playwright and Microsoft Edge are installed (or set `PLAYWRIGHT_MODULE_PATH` to an installed Playwright module and `PLAYWRIGHT_CHANNEL` to your browser channel). Start the website before running smoke checks.

Verified on 17 December 2026 after the dark redesign: production build passed; 74 browser checks passed with no browser errors or failed assets. Checks covered default dark mode, persistent light/dark preferences, full-width hero composition, desktop mega-menu hover/click/keyboard/dismissal, readable light-theme navigation, 320–1440px widths, all solution/perspective routes, mobile menu and keyboard focus, industry tabs, HAMS wheel easing, hero parallax, form validation, draft preparation and local download, unknown-route 404, and reduced motion. Screenshots are in `test-results/`. No email was sent during verification. Next.js was updated to 16.5.2 after npm audit identified advisories in the HAMS reference project's 16.4.3 version; the updated dependency audit reported zero vulnerabilities.

GitHub Pages deployment is configured in `.github/workflows/github-pages.yml`. Each push to `main` builds and publishes the main website at https://omnitridentai.github.io/Omni-Trident-AI/. The Pages build prerenders all routes and serves assets and navigation beneath `/Omni-Trident-AI/`; the default build remains the Cloudflare/Lovable target.
