# Wildblocks backlog — priorities

The authoritative details and acceptance status remain in [tasks/todo.md](tasks/todo.md). This entrypoint adds clear prioritization without changing historical story IDs.

| Priority | Story | Current position | Next acceptance work |
| --- | --- | --- | --- |
| P0 | WB-002 | Native QA incomplete | Source-mode graphical QA passed; use new isolated packaged-executable mode for actual downloaded macOS/Windows/Linux acceptance |
| P0 | CI/release health | Latest main requires continued monitoring | Diagnose failures and verify recovery; keep all packaging targets enabled |
| P1 | WB-006 | Implemented; product acceptance incomplete | Native Linux graphical bed/respawn passed; extend two-client QA to packaged executable and verify actual macOS/Windows downloads |
| P1 | WB-005 | Dependency automation investigation | Verify a fresh updater run, not just a clean npm audit |
| P1 | WB-007 | Implemented; native UI acceptance pending | Native save/rename/remove/status/select/direct Join verified; finish offline UI recovery and packaged-client acceptance |
| P2 | WB-008 | Candidate | Refine cooking/food vertical slice after primary gameplay reliability |
| P2 | WB-009 | New idea · unassigned | Easy-to-craft automation: switches, triggers, timers and advanced devices, with plentiful resources and accessible building workflows |
| P2 | Business validation | Exploratory hypothesis | Identify likely SMB operator (education/community/event), test willingness to pay before billing or SaaS scope |

For WB-001, WB-003 and WB-004 see the completed technical evidence in the authoritative [backlog](tasks/todo.md). The standards adoption work preserves and supplements those records. New urgent problems should be logged and fixed ahead of speculative gameplay expansion.

**Intake policy:** New feature requests enter the backlog first, with scope and acceptance criteria, and are assigned to a Sprint during prioritization. Only confirmed urgent break/fix work may interrupt the current Sprint. Do not implement or merge exploratory feature work before Sprint assignment.
