# Technology Stack

Next.js App Router, Node.js LTS, npm, JavaScript/JSX, Tailwind, shadcn/ui (JS configuration), Lucide, React Hook Form, Zod, TanStack Query, CodeMirror 6, react-markdown/remark/rehype sanitization, Shiki, Mermaid strict mode, pg, SQL migrations, Argon2id, Pino, PostgreSQL FTS/pg_trgm, private S3-compatible storage, Vitest, Playwright, Docker Compose. Phase 00 verifies supported versions, licensing, vulnerabilities, native Argon2 build, ESM compatibility and pins lockfile. No TypeScript source or config; no external fonts required.

## Phase 00 selection — 2026-11-27

Only foundation dependencies are installed. Exact direct pins and the transitive integrity lock are in root package.json/package-lock.json. Runtime: Node 24.19.0, npm 12.2.2, Next 16.4.6, React/React DOM 19.3.1, pg 8.23.1, server-only 0.0.1, Zod 4.6.7, Pino 10.4.0, Argon2 0.45.2. Tooling: ESLint 10.15.0, @eslint/js 10.0.1, @next/eslint-plugin-next 16.4.6, eslint-plugin-react-hooks 7.1.1, Tailwind/@tailwindcss/postcss 4.3.5, Vite 8.4.0, Vitest/@vitest/coverage-v8 5.1.2, Playwright 1.65.1.

ESLint uses the compatible official Next plugin directly: eslint-config-next currently brings plugins whose peers conflict with ESLint 10; ESLint 9 is deprecated. No forced peer resolution is used in the final installation. Webpack is selected using Next's built-in flag after reproducible Turbopack/PostCSS subprocess failures on the Windows host. ESM imports and the native Argon2 addon are tested without implementing identity features. PostgreSQL 17 image and Node 24.19.0 Debian image are pinned by digest in Compose/Dockerfile. Application and migration use the same application image.

No future-phase editor, storage SDK, UI component library, integration, or worker is installed/scaffolded. Dependency licenses include native image-processing components with LGPL notices; preserve upstream notices/source obligations when distributing an image. See phase report for exact verification evidence and limits.

## Phase 01 additions

Approved UI pins: @radix-ui/react-dialog 1.3.1, @radix-ui/react-dropdown-menu 2.2.1, @radix-ui/react-slot 1.5.0, class-variance-authority 0.7.1, clsx 2.1.1, tailwind-merge 3.7.1, lucide-react 1.81.0, next-themes 0.4.6, @fontsource-variable/inter and @fontsource-variable/jetbrains-mono 5.3.0. Dev-only accessibility tooling: @axe-core/playwright 4.14.1. React/Next/Node pins are unchanged. components.json selects JavaScript/RSC and shadcn-style Radix primitives; no TS generator output is used. Font licenses add OFL-1.1; axe remains MPL-2.0 tooling. Audit, tree, runtime/UI tests, and limitations are recorded in the Phase 01 report.

## Phase 03 UI follow-up, 2026-11-28

Owner requested a favicon, replacement of browser-looking controls with shadcn/Radix, Browse spacing and antislop-ai installation. Added pinned @radix-ui/react-select 2.4.1 and @radix-ui/react-checkbox 1.4.1; their published peer ranges include React 19. Shared JS components retain semantic design tokens, Radix form integration, keyboard interaction and focus behavior. Text inputs and textareas remain shared styled native elements, consistent with shadcn composition.

antislop-ai 3.2.33 was installed through the official interactive CLI for this project into .codex/skills with the core and five specialist skills. It is agent guidance, not an application runtime dependency or an external AI integration. Root AGENTS.md routes to these local files and to existing project constraints; DESIGN.md records the approved direction. Owner selected an audit of prior UI plus during mode for subsequent work in this conversation. No global mode preference was saved. Audit findings and the scoped delivery gate are kept under anti-slop/.
