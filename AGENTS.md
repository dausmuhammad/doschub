<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.codex/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.codex/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.codex/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.codex/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.codex/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.codex/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

## DocsHub project instructions

Read `docs/AGENTS.md` and `docs/DECISION_REGISTRY.md` before changing application scope. Preserve phase gates, JavaScript/JSX, centralized server authorization, immutable applied migrations and private test fixtures. Antislop filters the existing approved design direction in `DESIGN.md`; it does not authorize unrelated redesigns or future phase features.

Owner workflow selected on 2026-11-28: audit existing Phase 00-03 UI, record additional findings for selection, and use during mode for subsequent work in this conversation. Do not save a global mode preference without an explicit request. Commit and push always require fresh owner approval; the previous Phase 03 push authorization has been used.

Current owner instruction on 2026-11-28: fix audit findings 4-7, and stop Git work for now. The latest commit/push request was paused before staging or committing. Continue the authorized UI repairs, but do not resume Git operations until the owner asks to resume them.

Subsequent owner instruction on 2026-11-28: "lu push commit dulu dah sebelum perubahan" explicitly resumes Git for one checkpoint of the completed UI repairs before applying shadcn preset b6tOz2I0x. This permission covers that checkpoint only; publishing later preset changes requires fresh owner approval.
