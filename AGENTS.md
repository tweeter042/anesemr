# AGENTS.md

<!-- handoff:learnings:begin -->
## Session Learnings (auto-updated by handoff)

### Implicit Rules
- Project folder: /Users/tweeter042/Library/CloudStorage/GoogleDrive-tweeter042@gmail.com/My Drive/Web App/Anesthesia EMR (old ~/Downloads/AnesEMR retired)
- Repo tweeter042/anesemr = source of truth; Drive mirrors it; no auto push/sync, only when user asks
- Stack: vanilla JS, build.py concatenates src/*.js in fixed order into dist/Index.html, node --check on bundle, copies gas/Code.gs and appsscript.json
- Tests: Node + Playwright, tests/run-all.sh, run big suites in foreground groups
- Publish: Apps Script editor via browser; hash Monaco models; upload dist/Index.html via Drive; Save; re-hash; Manage deployments > New version; trash Drive temp copy
- New work/release starts from AnesEMR-source-v8.1.zip; v8.1 live as Apps Script version 11
- Standing: user writes Thai, reply Thai; mock data only, no real patient data; no real hospital branding; publish needs user go-ahead

### Key Decisions
- Decision: GitHub repo tweeter042/anesemr is source of truth, Drive folder mirrors it without .git — Reason: user rule; .git inside Google Drive sync risks corruption
- Decision: pushes and syncs manual only, on user request — Reason: user said 'remove auto push'
- Decision: repo mirrors folder layout as-is (zips, versioned Index/Code files, review folders, .handoff) plus .gitignore for .DS_Store — Reason: user asked to store folder data, not restructure
- Decision: old ~/Downloads/AnesEMR emptied after sha256 verification of all 341 unchanged files — Reason: user authorized delete after move
- Decision: merge other chat v8 with this work as v8.1 — Reason: both builds were live; user chose merge
- Decision: each release gets change-log entry (version, Thai date, model, model version, model ID, changes); publish needs user go-ahead; same web app URL — Reason: standing project rules

<!-- handoff:learnings:end -->
