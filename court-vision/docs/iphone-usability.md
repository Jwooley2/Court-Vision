# iPhone usability — approval preview

The sticky desktop navigation previously extended past the phone viewport. At 720 CSS pixels and below, it is now a labelled Menu disclosure with an active-section indicator, 44px link targets, and Escape to close and return focus. Wider screens keep inline navigation. Mobile content uses smaller side gutters instead of hiding horizontal overflow.

## Acceptance criteria

- At phone widths, visitors can reach every existing route without horizontal scrolling, including after expanding ranking or award details.
- Choose a preset, jump directly to the ranking, then return to the weights without resetting anything. Jump targets clear the sticky header.
- Presets, range controls, award disclosures, and key actions have at least a 44px target height. Inputs/selects on the phone use 16px text. Search and filters remain usable in a narrow layout, and profile tabs stay tappable.
- The release changes no basketball inputs, missing-data logic, scoring, private-save behavior, production records, or desktop column layout.

## Preview checks

Ran the local production build against a read-only 12-player snapshot. Playwright on both WebKit and Chromium passed touch menu/navigation, Escape and focus, results links, slider tap, score changes, award expansion, save/reload, combined name/decade search, and regular-season-to-playoff profile switching. Confirmed no page-level overflow on the main routes across 320, 375, 390, and 430px portrait, 844px landscape, and 1280px desktop views. Existing 38 tests, ESLint, and Next.js build passed. These are browser checks at representative widths, not a test on physical iPhone hardware.

The downloadable interactive Rankings preview used the same components and a local roster snapshot. The approved production release combines the mobile usability improvements with Starting Five.
