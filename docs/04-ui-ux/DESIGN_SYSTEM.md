# Design System

Royal Blue \#2563EB; light background \#FFFFFF, sidebar \#F8FAFC, text \#0F172A, border \#E2E8F0; dark background \#0F172A, sidebar \#111C30, surface \#1E293B, text \#F8FAFC, border \#334155, primary \#60A5FA. Semantic tokens, no hardcoded per-screen colors. Inter body 16px/1.75, dashboard 14px, H1 32, H2 24, H3 20; JetBrains Mono 13–14px code; local fonts. Spacing 4/8/12/16/24/32/48/64; radius 6–12; inputs 40px, mobile targets 44px. HTTP GET blue, POST green, PUT amber, PATCH purple, DELETE red; labels always visible. Shared buttons, dialogs, tables, skeletons, callouts, status, navigation, editor and API components. Light/Dark/System preference persisted. WCAG 2.2 AA target, keyboard focus and contrast tested.

## Phase 01 implementation

Semantic variables live in `src/app/globals.css`: background/sidebar/surface, foreground/muted, border/control-border, primary/focus, success/warning/danger/purple and their surfaces; spacing/radius/font tokens are shared. Interactive borders/focus use stronger contrast than decorative dividers. Components expose semantic class names; screen components do not define their own colors.

Inter Variable and JetBrains Mono Variable are bundled from Fontsource 5.3.0 (`wght.css`) and served locally, including font licenses. Theme preference is the non-sensitive `docshub-theme` key, with System as default and CSS-driven icons to avoid client/server label mismatch. next-themes initializes the root class before hydration; root-only hydration suppression covers this expected attribute difference.

Radix provides dialog/drawer focus handling and theme-menu keyboard controls. Shared primitives, callouts (including error/forbidden presentation), badges/HTTP labels, table/code scroll containers, empty state, and reduced-motion skeletons are available. They do not implement an editor, renderer, permission service, or API-reference feature. Portal/Studio/Admin shells have no business data. The display of a navigation item is not an authorization grant.

## Owner background refinement, 2026-11-28

The owner requested a slightly darker canvas so components do not blend into it. The current light background token is #EEF2F6 with white component surfaces; dark background is #0B1120 with #1E293B surfaces. Login shares the background token. Light subtle text is #5B6B80 so small text retains normal-text contrast on the new canvas (4.837:1); links retain #2563EB (4.594:1 on the canvas). This owner-requested refinement supersedes the original canvas values above without changing layout or component behavior. DESIGN.md records the same direction.
