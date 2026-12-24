# Wildblocks backlog — priorities

The authoritative details and acceptance status remain in [tasks/todo.md](tasks/todo.md). This entrypoint adds clear prioritization without changing historical story IDs.

| Priority | Story | Current position | Next acceptance work |
| --- | --- | --- | --- |
| P0 | WB-002 | Native QA incomplete | Published v0.14.0 macOS ARM64 download passed full packaged save/restart QA; Windows/Linux/macOS Intel packaged gameplay remains unverified |
| P0 | CI/release health | Latest main requires continued monitoring | Diagnose failures and verify recovery; keep all packaging targets enabled |
| P1 | WB-006 | Implemented; product acceptance incomplete | Published v0.14.0 macOS ARM64 download passed two-client graphical bed/respawn QA; other packaged platforms remain unverified |
| P1 | WB-005 | Dependency automation investigation | Verify a fresh updater run, not just a clean npm audit |
| P1 | WB-007 | Implemented; native UI acceptance pending | Native save/rename/remove/status/select/direct Join verified; finish offline UI recovery and packaged-client acceptance |
| P2 | WB-008 | Candidate | Refine cooking/food vertical slice after primary gameplay reliability |
| P2 | WB-009 | New idea · unassigned | Easy-to-craft automation: switches, triggers, timers and advanced devices, with plentiful resources and accessible building workflows |
| P2 | Business validation | Exploratory hypothesis | Identify likely SMB operator (education/community/event), test willingness to pay before billing or SaaS scope |

For WB-001, WB-003 and WB-004 see the completed technical evidence in the authoritative [backlog](tasks/todo.md). The standards adoption work preserves and supplements those records. New urgent problems should be logged and fixed ahead of speculative gameplay expansion.

**Intake policy:** New feature requests enter the backlog first, with scope and acceptance criteria, and are assigned to a Sprint during prioritization. Only confirmed urgent break/fix work may interrupt the current Sprint. Do not implement or merge exploratory feature work before Sprint assignment.

## World expansion intake — Dec 4, 2026

The MMO-like direction is now tracked in [WORLD_EXPANSION.md](WORLD_EXPANSION.md) and [tasks/todo.md](tasks/todo.md). Prioritize **WB-010 named town/outskirts/wilderness zones**, then **WB-011 durable connected regions**, **WB-012 progressively larger settlements/cities**, **WB-013 dungeons**, **WB-014 parties/raids**, and **WB-015 world navigation**. Gameplay milestones are independent, testable slices; the current 64×64 overworld is not already a multi-zone MMO. Do not overwrite legacy player builds, change game authority to client-side, or claim dungeons/raids shipped ahead of playable validation.

**WB-011 implementation:** A safe, isolated per-region save module and a server-side travel authorization registry (`server/region-travel.mjs`, unit-tested) are in place; real in-game region travel, session wiring and persistence after travel remain the next critical acceptance task. See tasks/sprints/06.md.

## WB-016 — Mobile play and native packages (Dec 12, 2026)

**Status:** In progress, first touchscreen gameplay slice. Android-first then iOS; same original Wildblocks game, world format and existing self-hosted multiplayer protocols. First PR: coarse-pointer touch D-pad and actions, touch swipe camera control, no extra dependencies. **Not yet shipped:** APK/AAB, TestFlight/iOS build, mobile-device acceptance, app stores or a mobile backend. Future acceptance: test on physical Android browser, persistent buttons and camera, controls with login/menus/inventory, memory and frame rate, safe save/restart, then add installable Android Capacitor wrapper and optional iOS after signing prerequisites. Do not promise published app binaries before builds and device verification.

**WB-016 Android packaging slice (Dec 22):** Capacitor 8 native Android project, CI-assembled debug APK and eight-job merge gating. Physical Android gameplay, WebView rendering, multiplayer CORS/TLS compatibility, performance, signing and Play Store release remain separately unverified. iOS build is planned but not yet implemented.

**WB-016 iOS Simulator slice (Dec 22):** Swift Package Manager iOS project generated and unsigned simulator compiled locally with Xcode 27.3. CI compilation/artifact packaging is the next acceptance gate. No physical iOS simulator runtime was installed locally, and no IPA/TestFlight/device gameplay has been validated. Secure cross-origin multiplayer remains outstanding.
