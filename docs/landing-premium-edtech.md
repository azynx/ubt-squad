# Public landing: premium EdTech

The signed-out home page now introduces UBT SQUAD before opening the existing authentication form. Built from `origin/main` at `15c775e`; course players, Story chapters and server mutations are unchanged.

## Page and visual system

- `src/components/landing/PublicLanding.tsx`: public page, KAZ/RU switcher, mobile navigation and a native modal wrapper for existing authentication.
- `landingCopy.ts`: one translation object for all landing text. KAZ is the default; the selection persists locally. Authentication retains its existing copy and logic.
- `LandingPrimitives.tsx`: Button, NavLink, MarkerStroke, SectionHeading and ProductCard, plus restrained reveal/counter components.
- `ProductPreviews.tsx`: read-only illustrations of topic review, daily missions, Mock UNT history and FLOW. Values are explicitly identified as examples; no student data or projected-score promises.
- `landing.css`: scoped navy, yellow, coral, cyan and off-white tokens; marker strokes use SVG and transform/opacity transitions. No image assets, background video or continuous floating animation.
- `landing-fonts.css` and `public/fonts`: self-hosted Manrope and Unbounded with Cyrillic extensions for Kazakh. OFL license files and source/hash metadata are included in `public/fonts/provenance.json`.

The gold tile with the Kazakh Ұ character preserves the existing application mark. Unbounded is limited to the hero accent. The reference informed only the requested cleanliness and small hand-drawn accents; no reference artwork, content or assets were reused.

## Integration boundaries

`landingRoute.ts` limits the page to the signed-out dashboard at `/`. Authenticated pages, explicit tab links, invitation links, creator profiles, Telegram entry and profile-setup recovery keep their existing entry points. Landing code is lazy-loaded and CSS is scoped.

The primary CTA opens registration; login opens the existing login mode. `AuthModal` receives one optional `initialMode` prop, defaulting to its previous login behavior. A native dialog provides modal focus containment, Escape handling and focus restoration; background scrolling is locked while open.

## Validation

- `npm run lint`: full TypeScript passes.
- `npm run build`: client and server production builds pass. Existing large application chunks still produce Vite's bundle-size warning.
- `node --import tsx --test tests/landing-route.test.ts tests/story-mechanics.test.ts`: 6 tests pass, including protected entry points and shared Story completion/progress regressions.
- `tests/landing-browser.test.ts`: Edge at 1440, 1024, 768, 390 and 320 px; both KAZ/RU pass with no horizontal overflow or clipped headings, buttons or cards.
- WebKit at 390 px: both languages, registration opening, Escape/focus restoration and language persistence pass. This is an automated WebKit check, not a physical iPhone test.
- Browser checks also cover reduced motion, keyboard focus, marker hover without size changes, section navigation and local-only fonts/assets.

The browser harness bundles the actual landing against an isolated authentication adapter. It never creates accounts or contacts Firebase; authentication submission deliberately fails in this visual preview. `LANDING_PREVIEW=1 node --import tsx tests/landing-browser.test.ts` serves it at `http://127.0.0.1:4193`. Playwright can be supplied via `PLAYWRIGHT_MODULE`; `LANDING_WEBKIT=1` selects WebKit. The harness uses the production base stylesheet, so build first.

No merge or deployment is part of this change.
