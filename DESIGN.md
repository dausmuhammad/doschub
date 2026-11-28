# DocsHub design direction

Source: the approved `docs/04-ui-ux/DESIGN_SYSTEM.md`, Portal/Studio/Admin specifications, and the owner's request for shadcn-style components with Radix primitives. This file records the existing direction, not a new redesign.

- Product: internal technical documentation for AMS, AHS, BAS, BPS, ES and IS; readers, authors and administrators.
- Character: readable, practical and calm; workspace names, collection visibility and access decisions carry the hierarchy.
- Palette: Royal Blue #2563EB on light surfaces; #60A5FA on dark surfaces. Semantic tokens separate content, controls, borders and feedback. Blue identifies navigation and actions, not decoration.
- Background refinement requested by the owner on 2026-11-28: light canvas #EEF2F6 behind white component surfaces; dark canvas #0B1120 behind #1E293B surfaces. Login uses the same canvas token. The darker canvas makes component boundaries easier to perceive.
- Light subtle text uses #5B6B80 to retain normal-text AA contrast against the darker light canvas (measured 4.837:1); this replaces #64748B, which would fall to 4.230:1 on that canvas.
- Typography: locally served Inter for reading and administration; JetBrains Mono for technical identifiers and code. Existing scale and component density remain consistent with the approved design system.
- Composition: persistent application navigation, content heading, task-specific lists or forms. Instructions and their Browse action form a single group with a 16px gap. Larger gaps separate independent tasks.
- Components: shadcn-style JavaScript components backed by Radix for Select, Checkbox, Dialog and menus. Native text inputs remain inside shared Input components, as in shadcn. Content tables and cards keep semantic HTML.
- Identity: the blue book mark used in the header also identifies browser tabs. This follows the existing DocsHub mark and the explicit favicon request.
- Icons: book for documentation, chevrons for expandable choices, check for selected state; icons support labels and do not replace them.
- Elevation: shadows only distinguish floating dialogs and selection menus from the page beneath them.
- States: empty/loading/error feedback is explicit; selection menus show the selected item, focus and disabled states. Animation is limited to existing feedback and respects reduced motion.
- Dials: ENERGY 1 / RHYTHM 2 / MOTION 1. The product prioritizes reading and access management; headings, table rows and form groups vary density by task without a decorative landing-page layout.
- Scope: the current follow-up fixes favicon, native-looking controls and Browse spacing. The legacy audit records additional work for the owner to select separately.
- The owner subsequently selected audit findings 4-7: visible Coming soon labels for unavailable menu entries, return focus to the exact account-dialog opener, task-specific overview copy, and workspace/section browser titles authorized on the server. Availability badges communicate an actual unavailable state; they do not enable future features. Other colors, typography and dials stay unchanged.
- Collections, Members and Settings that already exist inside a workspace remain in its contextual navigation. Duplicate global placeholders are removed rather than falsely labeling those existing features Coming soon. Future-only entries retain an explicit availability label on a second line, with space for both text and state on tablet sidebars.
