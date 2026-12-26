# Wildblocks backlog

Status: Ready, In progress, Blocked, Review, Done. Points are relative scope. Product acceptance is tracked separately in the sprint review. This file is the authoritative story-status list.

## Sprint 1 — dependable saves and releases

### WB-001 — Verify the published release (1 point)
**Status:** Done · technical evidence recorded November 9, 2026.
**Outcome:** Players can find the current client and server downloads.
**Acceptance:**
- [x] 0.13.0 release and successful packaging run identified.
- [x] All 11 expected packages are uploaded and nonempty.
- [x] All package digests match the downloadable checksum manifest.
**Verification:** GitHub release metadata, workflow conclusion and manifest comparison. This does not claim every downloaded binary was manually launched.
**Dependencies:** None. **Files:** sprint evidence only.

### WB-002 — Verify restore and restart in the desktop client (3 points)
**Status:** In progress · December 3 published v0.14.0 macOS ARM64 download passed isolated native WB-002 acceptance (other platforms pending). November 29 automated Linux x64 Electron/Xvfb graphical acceptance passed (GitHub Actions run 46229042059), with five screenshot artifacts and real movement, facing, full native quit/relaunch, food use, UI restore/undo and two-world isolation. Packaged macOS client verification and human visual release acceptance remain open. Earlier November 22 isolated macOS Electron profile verified saved inventory and hunger, crop growth, facing, two-world isolation, UI backup restore/undo, and those saved fields surviving a complete Electron quit/relaunch. The state was injected into disposable QA storage and inspected read-only after restart; manual inventory/crop gameplay manipulation, an independently verified moved player position and screenshot-based visual acceptance remain open.
**Outcome:** Players trust that a world returns to its saved state.
**Acceptance:**
- [x] In a disposable slot, save distinct position/facing, inventory, hunger and crop state, fully quit, reopen and verify those values. *(automated Linux x64 Electron/Xvfb evidence; macOS packaged-client approval separate)*
- [x] Restore a known session backup through the UI, verify it, undo the restoration before another session, and confirm a second slot remains unchanged. *(automated Linux x64 Electron/Xvfb evidence; macOS packaged-client approval separate)*
- [x] Record screenshots/read-only diagnostics and exact steps; reproduce and fix any app defect or identify the specific automation blocker without claiming a pass. *(automated Linux x64 Electron/Xvfb evidence; macOS packaged-client approval separate)*
**Verification:** Native Electron source QA on November 22 used a fresh disposable `--user-data-dir`, seeded two world slots with different states, reloaded, invoked the Restore button twice to verify reversibility, then quit and relaunched the same isolated profile. QA values: inventory material 30 count 1 vs backup 3; hunger 14 vs backup 7.25; crop growth 145 vs 81; yaw -0.4 vs 0.7; second world seed unchanged. Regression now checks those fields and distinct saved X coordinates across backup/undo. An additional automated acceptance scenario now drives real till/plant/grow/eat operations, then reconstructs World, Gathering, playerVitals and resumePlayer from saved data through reopen, backup restore, undo and a second unchanged world (CI validation pending). The read-only native QA hook now includes defensive copies of facing, hunger, inventory, crop growth, mode, and local world ID to support precise desktop comparisons (CI pending). An opt-in `npm run qa:native:wb002` Electron/CDP runner now exercises disposable-profile real movement, facing, save/quit/relaunch, food use, UI backup/undo, a second unchanged world and screenshots; **Linux Xvfb graphical CI validation is pending**, and native macOS execution remains unconfirmed because the authorized Mac command connection timed out. Linux Xvfb native GUI movement, food, full process restart, UI backup restore/undo and screenshots are now verified in [run 46229042059](https://github.com/drakeg/wildblocks/actions/runs/46229042059), screenshot artifact `native-wb002-qa-screenshots`. The original, post-restart and backup restore images were inspected and display correctly. Packaged macOS launch, hands-on play and visual release acceptance still require separate verification. Never replace or restore a human-used slot.
**Dependencies:** WB-001. **Files:** tests/world-library.test.mjs; dist/game.js only if a reproducible defect exists; sprint evidence.

### WB-003 — Protect unsaved progress during desktop exit (2 points)
**Status:** Done (technical) · PR #17 merged November 11, 2026; merged-main CI passed; product acceptance pending.
**Outcome:** A player is not silently told to quit successfully when local saving failed.
**Acceptance:**
- [x] Reproduce the storage-failure exit path in an isolated test; determine whether renderer checkpoint errors are swallowed.
- [x] On confirmed save failure, preserve the open session and offer a clear retry/export path; normal quit still completes when saving succeeds.
- [x] Meaningful tests cover failed and successful checkpoints, including hosted-server shutdown sequencing if changed.
**Verification:** Inspect desktop/preload.cjs and desktop/main.cjs with dist/game.js saveSession; focused automated tests and native failure/retry check. Do not fill human storage to simulate failure.
**November 28 server-side follow-up:** Discovered the authoritative server revoked its token before durably writing the final logout save. Fix commits the save first and only then revokes the session. A real HTTP test simulates disk-write failure using a disposable directory and verifies the same session can checkpoint, retry logout, and re-login with preserved position/direction. CI pending.
**November 28 follow-up break/fix:** The multiplayer Sign Out button previously swallowed checkpoint/logout errors and falsely reported successful sign-out. A focused fix now awaits the checkpoint before logout, preserves the connected session on failure, displays retry guidance, and prevents double submission. Automated success/failure order tests added; CI and native UI acceptance pending.
**Dependencies:** None; may proceed if WB-002 is blocked. **Files:** desktop/main.cjs, desktop/preload.cjs, dist/game.js, focused tests. Split if investigation exceeds this size.

### WB-004 — Record repeatable release checks (1 point)
**Status:** Done (technical) · checklist and 0.13.0 baseline recorded in RELEASES.md; product acceptance pending.
**Outcome:** Each release states what has actually been tested.
**Acceptance:**
- [x] Document source/head, tests, CI, expected assets and checksum checks in a reusable checklist.
- [x] Separate automated platform coverage from native manual checks and record unresolved limitations.
- [x] Apply the checklist to 0.13.0 and link the evidence from the sprint review.
**Verification:** Compare checklist against the actual packaging workflow; no redundant pipeline rewrite.
**Dependencies:** WB-001; desktop evidence depends on WB-002. **Files:** RELEASES.md, tasks/sprints/01.md.

## Ordered future backlog — not committed

### WB-005 — Diagnose dependency update automation (1 point)
**Status:** In progress · November 12 fresh macOS `npm audit --audit-level=high` passed with 0 high/critical and 3 moderate findings; successful Dependabot remediation still unverified.
**Outcome:** Dependency updates run reliably.
**Acceptance:** Identify the failed Dependabot step's actual cause; fix configuration or document an external outage; verify the next relevant run without weakening security checks.
**Verification:** Failed [Dependabot run 42562616375](https://github.com/drakeg/wildblocks/actions/runs/42562616375), job 128982137083, reports a minimatch security update that could only be solved by the updater via a downgrade of `@electron/packager` 20.3.0 to 18.4.4, or by a compatible override. The current lockfile already selects `minimatch` 10.2.6 and `@electron/packager` 20.3.0; do not introduce a downgrade based on the stale failed run. A fresh `npm audit --audit-level=high --json` on an isolated macOS clone (November 12) passed with 0 high/critical vulnerabilities, but identified 3 moderate advisories involving `@electron/asar`, `glob`, and `minimatch`. Review those separately and verify a new successful Dependabot update run before marking Done. **Dependencies:** None. **Files:** only affected configuration.

### WB-006 — Craft a bed and choose a respawn point (3 points)
**Status:** In progress · December 3 published v0.14.0 macOS ARM64 download passed native two-client bed/respawn acceptance (other platforms pending). Craftable bed foundation merged; this slice adds persisted personal bed binding, safe adjacent respawn, camp fallback and authoritative server interaction. Native isolated-source smoke test covers oriented bed world loading; isolated two-account HTTP integration verifies distinct persisted bed checkpoints, server-side rejection of forged coordinates and both accounts retaining their checkpoints across restart (103 automated tests passing). On November 24, two isolated native Electron clients registered and entered the same temporary Survival server; each client's authenticated `/api/state` listed the other account and the server reported 2 players. Automated two-account presence/logout/re-login coverage now passes (105 tests). Deterministic two-player survival simulation now verifies simultaneous fatal attacks, independent respawn by each player's bed, personal checkpoint persistence and isolated blocked-bed camp fallback (107 automated tests). On November 26, two separate native Electron profiles signed in to an isolated seeded Survival server, aimed at their own Woven beds, pressed R in the game UI and received success feedback; the server confirmed distinct checkpoint coordinates (31,13,30) and (35,13,30). An opt-in `npm run qa:native:wb006` scenario now runs two separate native Electron profiles on a disposable Survival server, binds each player's bed through R, verifies peer visibility and independent checkpoints, restarts the server and signs both accounts in again, and captures screenshots (graphical Linux x64 Xvfb CI **passed** in [run 46230442668](https://github.com/drakeg/wildblocks/actions/runs/46230442668)). The graphical run verified **both** R-to-bed bindings and personal checkpoints after server restart, and uploaded six screenshots; actual graphical defeat-to-respawn remains pending, as does packaged-client macOS/Windows acceptance.
**Outcome:** A home provides a meaningful safe return point.
**Acceptance draft:** Craft/place a bed with original assets; set and persist a personal spawn through interaction; recover safely if the bed is removed or blocked, including multiplayer validation.
**Slices:** (1) Craft/place/orient bed furniture with legacy-save coverage; (2) solo interaction and personal respawn fallback; (3) authoritative multiplayer interaction and validation.
**Verification:** Solo and server behavior, persistence and blocked-spawn tests, desktop demonstration. **Dependencies:** save reliability. **Files:** determine during refinement; split crafting, interaction and server work if needed.

### WB-007 — Rejoin a saved server (2 points)
**Status:** In progress · first slice allows saved named addresses with no credentials, strict URL validation and removal; desktop online/offline status verified in an isolated native Electron menu against a temporary server on November 21, including shutdown detection and normal quit. Two-client gameplay acceptance and packaged binary confirmation remain pending. Native macOS isolated-profile QA verified save, reload, select, remove and graceful quit on November 20; no human saves were touched.
**Outcome:** Players can easily reconnect to friends.
**Acceptance draft:** Add/name/remove saved addresses without storing passwords; display reachable/unreachable status and safe errors; joining respects administrator mode.
**Verification:** Address validation, local server unavailable/online cases and real menu interaction. **Dependencies:** None. **Files:** determine during refinement.

### WB-008 — Expand food and cooking (size after refinement)
**Status:** Idea.
**Outcome:** Survival offers more food choices with meaningful gathering and crafting progression.
**Next refinement:** Choose one crop or recipe, define costs/nutrition and growth rules, then split into a playable vertical slice. Animals and complex farming remain separate stories.

### WB-009 — Accessible creative automation and advanced crafting (size after refinement)
**Status:** Backlog · proposed November 24, 2026; **not committed to an active Sprint**.
**Outcome:** Encourage inventive builds with approachable triggers, switches, sensors, timers and connected devices without rare-resource grinding or confusing crafting workflows.
**Design principles:** Start with common timber, stone and other plentiful materials; output useful component quantities per craft; provide clear in-game recipe guidance, craftable intermediate parts and intuitive placement/interaction. Expand toward wiring, logic, sensors and repeatable mechanisms progressively, rather than requiring every system up front. Preserve the option for advanced circuits for players who want complexity.
**Candidate slices (choose during refinement):**
1. Affordable switch/trigger operating a nearby door or mechanism with no wiring prerequisite; document what is controlled and how.
2. Connected trigger links, simple timers and pressure-sensitive switches with obvious feedback.
3. More complex mechanisms and logic combinations, with discoverable recipes, accessible resource acquisition and sample blueprints.
**Acceptance criteria to refine before Sprint assignment:** A new Survival player can gather inputs, craft and place the first mechanism quickly; components work for local and server players under server authority; existing saves and inventory remain backward compatible; removal/replacement and restart preserve expected behavior; costs and usability are tested in real gameplay. Creative mode can prototype freely.
**Dependencies:** Stability and gameplay acceptance for WB-002/WB-006, confirmed roadmap priority. **Commercialization:** Do not assert player demand or willingness to pay without evidence.
**Process:** Requirements enter the backlog first unless they are urgent break/fix; prioritize and assign a slice in Sprint planning before merging gameplay code.

## MMO-style worlds, settlements, dungeons and raids — new direction (December 4, 2026)

This request is committed as a **phased** product direction. Technical scope, dependency order, saved-data guarantees and release gates are documented in [WORLD_EXPANSION.md](../WORLD_EXPANSION.md). Keep the existing small seed-generated towns intact while new connected regions are developed. No wholesale swap to an unrelated MMO framework.

### WB-010 — Named town and wilderness zones (2 points)
**Status:** Planned for Sprint 5; first implementation slice is deterministic read-only zone identity and HUD presentation, not additional maps or content.
**Outcome:** Players know which town, outskirts or wilderness area they inhabit.
**Acceptance:** Stable region IDs and human names for existing worlds; center/outskirts/wilderness transitions; both Survival and Creative HUD text; no edits to saved world structure; deterministic across seed and full reload; native UI acceptance and seven-job CI.
**Dependencies:** Finish current WB-005 PR CI and merge, preserve WB-002/WB-006 product evidence.

### WB-011 — Connected persistent regions (8 points, split into sub-stories)
**Status:** In progress, phase 1 independent region snapshot storage; real world travel still pending.
**Outcome:** Players cross between multiple persistent regions while retaining inventory, identity and return location.
**Acceptance:** Two real persistent regions, safe server-authoritative travel, stable region IDs, no cross-region edits or account leaks, retry/rollback on failed travel, restart test; original existing world remains the untouched legacy starting region.

### WB-012 — Villages, trade towns and city districts (5+ points, refine)
**Status:** Backlog, after region travel.
**Outcome:** Visually distinct inhabited settlements with useful services, roads and memorable landmarks, including one larger city.
**Acceptance:** Deterministic generation in new regions, varied scale/layout, save-safe building and interactive stations, no overwriting existing player builds, original textures/assets and real gameplay walk-through.

### WB-013 — First dungeon (5+ points, refine)
**Status:** Backlog, after multi-region/instance lifecycle foundation.
**Outcome:** Discoverable dungeon entrance, explorable rooms, encounters and a boss with a return path and replay rules.
**Acceptance:** One complete playable dungeon with solo/group entry, server-owned spawns/loot, persistence/reset and disconnect recovery; no item duplication or lost saves.

### WB-014 — Party and raid systems (8+ points, refine)
**Status:** Backlog, after first dungeon.
**Outcome:** Cooperative challenging raids with controlled group access and rewards.
**Acceptance:** Party invites/leave/kick, authenticated group entry, encounter stages, group reward accounting, reconnect/timeout and concurrent-player tests, safe failure recovery.

### WB-015 — Region map, challenge tiers and travel journal (3+ points, refine)
**Status:** Backlog, after region/settlement foundation.
**Outcome:** Players can plan adventures and understand travel distance, danger and destinations.
**Acceptance:** Clear original map UI, discoverability, readable waypoints and accessibility in desktop packaged clients.

### WB-016 — Shared mobile touch controls and Android/iOS delivery
**Status:** In progress. Sprint 7 touchscreen controls merged in #81; Sprint 8 adds native Android CI debug APK, not a store release.
**Outcome:** Play Wildblocks on Android and iOS with the same server, inventory, world persistence and progression as desktop.
**Acceptance (first slice):** Movement and look via touch without requiring keyboard/mouse; pause and interactive actions; controls hidden from non-touch desktop and welcome screens; regression tests for mapping/camera behavior and existing gameplay. Native device testing required before stating ready for mobile users.
**Subsequent slices:** Test browser/PWA on Android; Capacitor package APK and debug device test; responsive account/workshop/hotbar UX; performance and input reliability; iOS packaging and TestFlight when signing accounts are authorized. Do not add paid build services or publish app-store listings without permission.

**WB-016 iOS Sprint 9:** Native iOS SwiftPM project generated; unsigned simulator `xcodebuild` succeeded locally with Xcode 27.3. Add CI simulator artifact and ninth auto-merge gate, then test on an actual simulator/iPhone with player save, touch and secure networking. Do not describe as a signed IPA or TestFlight-ready build.

## New gameplay requests — advanced mechanisms, vehicles, fireworks, weather (December 26, 2026)

### WB-009 — Triggered mechanisms and affordable automation (P1)
**Status:** Sprint 10 foundation in review; playable integration pending.
**First playable slice:** Craft pressure plates (step) and push-buttons (interact), then link them to a nearby door or light without requiring a complex wiring network. Favor abundant timber, slate and iron, with multiple components per craft and clear recipe instructions. Provide placement and visible feedback, let players choose/remove links, and persist devices across save/restart.
**Later slices:** Timers, motion/proximity sensors, switches, logic gates, relays, powered doors/elevators/traps, programmable-but-sandboxed sequences and blueprints; devices must never execute arbitrary code or use unbounded server loops.
**Acceptance:** Survival recipes/costs and Creative access; client UI controls; server validates authenticated players, reach, ownership, inventory, block types and trigger activation; simultaneous players cannot create duplicate effects; duplicate steps are debounced; no item loss on unlink/removal; working save/restart and packaged GUI demonstration.
**Foundation only:** `dist/automation.js` defines safe trigger types, bounded links, entry/button event evaluation and cooldowns. It returns commands but **does not execute them**, craft components, wire gameplay or persist state; untrusted client events must not be used as authoritative input.

### WB-017 — Craftable motorized vehicles (P1 after first WB-009 playable slice)
**Status:** Planned, not implemented.
**Outcome:** Assemble an original drivable cart/buggy from obtainable parts, not a magically purchased vehicle.
**Craft chain hypothesis:** Smelt iron -> forge axles and wheels -> craft chassis and steering -> craft motor and fuel/energy source -> assemble a slow one-seat buggy at a garage/workbench. Add upgrades (cargo, lights, traction, multi-seat) after basic driving. Exact recipes/resources to be balanced against real gathering rates; Creative can prototype immediately.
**Acceptance:** One usable vehicle with mount/dismount, steering/braking, fuel or charge, safe speed and collision rules, world/chunk boundary handling, server-authoritative position and inventory, ownership/locking, stable saves/restarts and mobile input. No duplication on destruction or disconnect; preserve player builds.

### WB-018 — Craftable in-game fireworks (P2)
**Status:** Planned, not implemented.
**Outcome:** Players can build a festive launcher and craft original visual fireworks with different color/effect recipes, safe in-game-only effects and satisfying audio.
**Craft chain hypothesis:** Gather paper/fiber, mineral pigments and fuel ingredients -> craft star/effect cartridges -> assemble launch tubes -> launch a limited-ammo show. Recipes are game abstractions, not real-world pyrotechnic instructions. Add an automation trigger and optional sequencer to coordinate shows.
**Acceptance:** Fireworks consume their in-game ingredients once; particle/audio effects are bounded and accessible (reduced-flashes option); server authorizes launches and rate-limits multiplayer events; effects do not damage or overwrite player structures by default; saved inventories and multiplayer animation agree.

### WB-019 — Weather systems (P1)
**Status:** Sprint 10 deterministic simulation foundation in review; graphical/live integration pending.
**First playable slice:** Day/night-linked clouds, rainfall, storms, wind and snow in cold zones, with local visual/audio effects, weather HUD and administrator/gameplay settings. Predictable per-world persistence, with singleplayer pause and server authoritative ticking.
**Later:** Wet/dry ground visuals, weather-reactive farming, lightning visuals with accessibility option, wind movement, fog, seasonal/biome variation, weather station sensors/trigger integration, configurable frequency/intensity. Ensure particle budgets and mobile performance.
**Acceptance:** Same world seed + authoritative tick + climate yields same state after reload; no client-forged weather; player weather visible with performance settings on desktop/mobile; persistence/restart, multiplayer and pause behavior tested. Weather must not silently harm player builds or crops.
**Foundation only:** `dist/weather.js` computes deterministic clear/cloudy/rain/storm/snow by tick, seed and climate. It **does not** yet render weather or alter the running game.
