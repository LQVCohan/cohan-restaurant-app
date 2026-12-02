# Project-wide logs

The existing documentation hub describes architecture, QA and operations. Current project status is spread across Git, GitHub PRs/issues/Actions, Trellis records and session journals.

- Link a recurring project log directory from `docs/README.md`.
- Provide a progress file with the baseline commit, module status, recent milestones, active work, blockers and verification gates. Include a traceable Trellis task inventory with recorded status and missing dates as-is.
- Record change history, open issues and risks, technical decisions, QA, release/deployment, incidents, security, and operations/data changes. Link the existing guides for procedures.
- Use an isolated documentation branch off main. Verify relative links, the exact task inventory, revision references and the documentation diff before publication.

Inputs are repository files and read-only GitHub records. Application code, data, configuration, operational events and historical task statuses are outside the edit scope.

## Verification

Verified 403 documentation links, 318 task register rows against the baseline JSON, 24 commit references, the conflict marker check and the staged diff. See the [session journal](../../workspace/codex/2026-12-02-project-logs.md).
