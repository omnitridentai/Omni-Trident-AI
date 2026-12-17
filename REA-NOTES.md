# Stripe navigation reference

Target: https://stripe.com/ (17 December 2026).

Used the installed REA skill and `capture_browser_scenario` against an owned temporary Chromium browser. Captured DOM, accessibility, screenshots, and declared navigation actions. The tool reported termination of its owned processes after each capture.

Observed in the live page's DOM/accessibility: left logo, horizontal navigation with disclosure buttons and paired chevron paths, grouped Products/Solutions/Developers/Resources labels, a direct Pricing link, compact sign-in/contact actions, and a separate hamburger/mobile navigation structure.

Applied to this project: compact transparent top navigation, grouped solution/industry/company/editorial destinations, a floating anchored panel, coordinated caret, understated icons, compact pill CTA, keyboard behavior, and a responsive mobile navigation surface. OmniTridentAi brand colors, typography, copy, and artwork remain its own.

Evidence parents:

- Initial page capture: `ev_6b7845cf395f61d86850d07779cbb85977812f1bd78d0cf57a7b49970f9b012d`.
- Declared Products/Solutions click replay: `ev_0f2d3a2ec8e79aa21c8fc7bcb4ba9a6f8b79920312078ae1d5bcaf035ee17cc8`.
- Declared keyboard replay with final DOM: `ev_f4188d1f49ec8cef62d12a9a21532c812fd3ce84b5dd592062964882e5d16114`.

Limit: the captured final accessibility trees did not expose expanded menu contents after those replay actions. Exact Stripe hover timing and every dropdown transition are not established by this capture. The local implementation's behavior is tested separately; it is not represented as a pixel-identical reconstruction.
