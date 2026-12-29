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

## Native toolchain major-version compatibility migration — Dec 25, 2026

**Priority P1, follow-up to current gameplay Sprint.** CI results for Renovate #96, #98, #99 and #100 show incompatible upstream majors. Do not merge a red native build, disable required jobs, silently relax the secure plist guard or assume these are transient network failures. Keep supported current major versions and accept compatible patch/minor/security fixes. Renovate temporarily defers *only* these specific major families until a dedicated integration PR is green.

- **plist 6 (#96):** `scripts/patch-plist-imports.mjs` explicitly checks plist 5.x override against the installed version to preserve the Electron packager ESM compatibility patch. Investigate plist 6 exported API, test postinstall and Electron packaging on every desktop target, and update version checks only after proof.
- **Gradle 9.6 (#98) and Android Gradle Plugin 9 (#100):** isolated upgrades are incompatible. Gradle 9.6 removes `org.gradle.api.problems.internal.InternalProblems` used by current AGP; AGP 9 requires Gradle 9.6 while current wrapper is 8.14.9. Plan a coordinated compatible Gradle/AGP upgrade, and test Android APK and all existing mobile/desktop builds.
- **Capacitor 9 (#99):** Android build fails resolving `cdvPluginPostBuildExtras` inside generated Cordova Gradle project, and iOS SwiftPM package requires iOS 16+ instead of current minimum 15. Plan regenerated native templates and a deliberate min-iOS compatibility decision, then prove actual Simulator/APK compile and gameplay smoke.

**Acceptance:** coordinated major-migration PR(s) demonstrate `npm ci`, `npm test`, `npm run check`, audit with zero high vulnerabilities, desktop packages, Android APK, iOS Simulator app and Docker server smoke, with all required CI jobs green. Preserve existing mobile SDK safety/TLS requirements. Restore major Renovate proposals once migrations are compatible, document versions and tests in SPRINTS/RELEASES/AGENTS. Do not represent this deferral as completing major upgrades.

## New advanced crafts and world atmosphere — December 26, 2026

Player-requested roadmap, detailed acceptance in [tasks/todo.md](tasks/todo.md):

| Priority | Story | Status | Immediate next playable work |
| --- | --- | --- | --- |
| P1 | WB-009 pressure plates/buttons/automation | Sprint 10 pure-model foundation in review | Craft/place a pressure plate and button; connect nearby door or lamp; safe multiplayer activation, restart and removal |
| P1 | WB-019 weather | Sprint 10 pure-model foundation in review | Wire deterministic server/world weather to saved clock and original rain/snow/cloud visuals; verify native/mobile framerate |
| P1 | WB-017 motorized vehicles | Planned, no gameplay yet | Refine craftable motor/axles/wheels/chassis, then one drivable buggy with server ownership and collision |
| P2 | WB-018 fireworks | Planned, no gameplay yet | Craft visually distinct safe in-game cartridges and a launch tube; integrate triggerable shows and reduced-flash mode |

**Release rule:** Model-only modules are not playable features. Do not claim a new crafting recipe, vehicle, launch effect or visible rain until integrated with the production game UI, world saves and multiplayer authority and tested in packaged builds. Existing CI/native toolchain health and player-save safety remain required gates. Avoid real-world firework chemistry instructions.

**WB-019 visual continuation (Dec 26):** A follow-up PR connects weather simulation to live gameplay HUD, sky tint, ambient/sun brightness and fog. All five modeled conditions are distinguishable in the UI; rain/snow particle effects and native acceptance are still pending. Weather remains derived from the active world's seed and existing world clock (including the remote server clock) without changing save formats.


**WB-009 first playable slice (Dec 26):** New pressure-plate PR adds a craftable floor trigger that automatically toggles the nearest door within 8 blocks when stepped on, with multiplayer server evaluation, debounce, original icon, and world/inventory persistence. Full native GUI and CI acceptance pending. Next: explicit target links, push buttons and timed outputs; keep these separate from foundational generic trigger definitions.


**WB-009 push-button follow-up (Dec 27):** Next PR adds craftable push buttons with R/right-click interaction targeting the nearest door, original icon, server-side raycast enforcement, five focused tests and legacy save compatibility. CI / packaged GUI verification outstanding. Explicit target selection, timers, sensors and chained automation are not yet implemented.


**WB-009 configurable links (Dec 28):** Shift+R on a plate/button cycles explicit timber-door targets within 8 blocks, then returns to automatic nearest selection. Links persist in world snapshots and are cleaned up when devices/doors are removed. Multiplayer selection is authenticated and server-raycast. Node unit suite and focused HTTP acceptance passed on an isolated Mac test checkout; native desktop/mobile UI and full platform CI remain pending. Next: UX feedback, timers, sensors and more device types.
