# Public landing: premium EdTech

The signed-out home page now introduces UBT SQUAD before opening the existing authentication form. Built from `origin/main` at `15c775e`; course players, Story chapters and server mutations are unchanged.

## Page and visual system

- `src/components/landing/PublicLanding.tsx`: public page, KAZ/RU switcher, mobile navigation and a native modal wrapper for existing authentication.
- `landingCopy.ts`: one translation object for all landing text. KAZ is the default; the selection persists locally. Authentication retains its existing copy and logic.
- `LandingPrimitives.tsx`: Button, NavLink, MarkerStroke, SectionHeading and ProductCard, plus restrained reveal/counter components.
- `ProductPreviews.tsx`: read-only illustrations of topic review, daily missions, Mock UNT history and FLOW. Values are explicitly identified as examples; no student data or projected-score promises.
- `landing.css`: scoped navy, yellow, coral, cyan and off-white tokens; marker strokes use SVG and transform/opacity transitions. No background video or continuous floating animation. The Story spotlight reuses the original CH07 transport-ring art; its provenance is documented in `docs/ch07-momentum-last-impact.md`.
- `landing-fonts.css` and `public/fonts`: self-hosted Manrope and Unbounded with Cyrillic extensions for Kazakh. OFL license files and source/hash metadata are included in `public/fonts/provenance.json`.

The gold tile with the Kazakh Ұ character preserves the existing application mark. Unbounded is limited to the hero accent. References from the education galleries on 99designs and Dribbble informed the product-first direction. No reference artwork, content or assets were reused. The stronger second version uses a paper hero, oversized ink typography, a warm yellow demonstration frame and a cinematic Story spotlight.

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

## Interactive preview revision

`ExperiencePreview.tsx` adds three explicit demonstrations before registration: a percentage slider showing 15% of 240 = 36; a momentum experiment with adjustable mass; and clearly labelled sample progress. The simplified momentum animation shows perfectly inelastic coupling: both modules travel together after contact, and displacement scales with their shared speed `4m/(m+3)`. The revealed incoming/total momentum is `4m`. This is an explanatory schematic, not the actual course player. It uses local component state only and awards no XP. Reduced-motion mode shows the final state immediately.

`landing-experience.css` scopes the experience-led presentation. `StorySpotlight` places the real PROJECT ZERO art directly after the hero. KAZ/RU demo instructions and feedback share the translation object. The browser checks exercise both sliders with the keyboard, verify 36 and 20 kg·m/s, switch to sample progress and verify that the local Story image loads in both Edge and WebKit.

## Immersive course showcase revision

The white hero was replaced with a midnight/gold composition. `CourseShowcase.tsx` displays a physical collection of course covers: existing PROJECT ZERO and English Episode 00 artwork, plus an original code-native mathematical sculpture. No stock or reference visuals are copied. The specific quality reference inspected was Conceptzilla's [E-learning Platform Web Design](https://dribbble.com/shots/25836271-E-learning-Platform-Web-Design): only depth and visual emphasis inform this original composition, not its green palette, layout, assets or text.

Arrow controls and cover buttons select one course; selection changes the depth/order of the collection. Mouse movement produces a bounded five-degree tilt using CSS custom properties, with no React rerenders per frame. Entry motion runs once, and all motion is disabled with reduced-motion preference. Touch and keyboard users use the same buttons without requiring hover. The useful learning demos now occupy their own section below the hero. Four benefit sections form a compact dark grid instead of long white alternating rows. Browser checks now also verify all three course selections and pointer tilt.

Original assets retain their existing provenance: `docs/ch07-momentum-last-impact.md` and the English Episode 00 asset documentation. No chapters, rewards, audio or completion systems are changed.
