# Wildblocks Sprints

[Development process](tasks/plan.md) · [Detailed Sprint 1 evidence](tasks/sprints/01.md) · [Authoritative story statuses](tasks/todo.md)

The existing Agile history remains under `tasks/`. This file gives contributors a current view without resetting completed work. Sprint windows are planning periods, not autonomous scheduling or release triggers.

## Sprint 1 — Save and release reliability (Nov 9–15, 2026)
Goal: defend world saves and document release verification. WB-001 and WB-003/WB-004 technical work completed; WB-002 native inventory/crop/screenshot acceptance remains open. [v0.13.1](https://github.com/drakeg/wildblocks/releases/tag/v0.13.1) shipped as a maintenance release. Review and product acceptance are not automatically inferred from PR merges.

## Sprint 1 acceptance follow-up — Save/restart QA (Nov 22, 2026)
Native Electron isolated-profile verification now covers two saved slots, inventory and hunger values, crop growth, saved facing, UI backup restore/undo, and full app quit/relaunch. An additional regression protects distinct player coordinates and state across repeated restore/reopen. Screenshot review, actual gameplay inventory/crop manipulation and moved player-state confirmation remain open; technical source QA is not a published binary acceptance pass.

## Sprint 1 acceptance follow-up — Production farming-to-save regression (Nov 28, 2026)
Added a focused test for actual production till/plant/crop-growth/eat actions, then saving and reloading inventory, hunger, player position/facing, and crop growth, followed by reversible backup restore/undo and second-world isolation. CI pending; no new native graphical demonstration or manual release-binary pass is claimed.

## Sprint 1 native QA instrumentation (Nov 28, 2026)
Extend the existing read-only `window.wildblocksState` QA hook to expose exact facing, hunger, inventory and crop growth as defensive copies without authentication data. Native GUI acceptance and screenshots remain open; no saved data is mutated by diagnostics.

## Sprint 1 native acceptance harness follow-up (Nov 29, 2026)
Added a reusable opt-in native Electron acceptance runner using a disposable `--user-data-dir`, isolated WorldLibrary fixtures, true keyboard movement/look and food interaction, full process quit/relaunch, backup restore/undo and screenshots. The Linux x64 packaging CI now exercises the runner with Xvfb and saves screenshots (check pending). Native macOS graphical acceptance remains unverified because the connected Mac is timing out. Keep existing world data and release assets unchanged.

## WB-002 native graphical acceptance milestone (Nov 29, 2026)
**Verified:** [GitHub Actions run 46229042059](https://github.com/drakeg/wildblocks/actions/runs/46229042059), Linux x64 Electron under an isolated Xvfb display. The new `npm run qa:native:wb002` test passed genuine keyboard movement and facing, full process save/quit/relaunch with exact persisted state comparisons, food consumption, UI backup restore/undo and unchanged second slot. Five screenshots (`native-wb002-qa-screenshots`) were uploaded; inspected original world, restarted world and world-selection/restore visuals. This validates a real automated Electron renderer, **not** a signed/notarized macOS or Windows package, or an independently reviewed release binary. Human macOS and WB-006 graphical defeat acceptance remain open.

## Sprint 2 — Beds and dependable respawn (Nov 16–22, 2026)
Goal: complete WB-006 as a verified solo and multiplayer gameplay feature, then prepare v0.14.0 if remaining checks pass.
- Implemented in merged PRs: [bed crafting #27](https://github.com/drakeg/wildblocks/pull/27), [respawn checkpoints #29](https://github.com/drakeg/wildblocks/pull/29), [bed model #30](https://github.com/drakeg/wildblocks/pull/30).
- **Current verification:** native screenshot review and a full two-client graphical defeat demonstration remain open; two isolated native clients now verified real R interactions to bind their own Woven beds on November 26; deterministic two-player fatal combat and bed/camp fallback are now regression tested; isolated two-client native sign-in and reciprocal peer presence now verified, along with two-account checkpoint persistence integration tests. A completed CI matrix is not proof of native UI acceptance.
- **Next:** close repeatable QA gaps using isolated worlds and server data; address workflow or dependency regressions; maintain sprint evidence. Review/retrospective pending.

## Sprint 2 reliability follow-up — Multiplayer sign-out (Nov 28, 2026)
Fixed a discovered WB-003 save-safety regression: a multiplayer Sign Out had shown a false success after failed checkpoint/logout calls. Sign-out now requires a confirmed checkpoint and successful logout; failures remain visible and retryable. Automated regression tests and CI pending. No unrelated feature work was introduced.

## Sprint 2 reliability follow-up — Durable server logout (Nov 28, 2026)
Server logout previously revoked session credentials before the final save could complete. Save-before-revoke now preserves the retry path on disk failure, with isolated real HTTP regression coverage; CI pending and native client confirmation remains open.

## Sprint 2 native multiplayer acceptance follow-up (Nov 29, 2026)
Add reproducible two-client Electron UI smoke using isolated profiles and disposable pre-registered accounts/bed world. It drives genuine login and R-to-bind-bed interactions, checks reciprocal presence, confirms distinct server-authoritative checkpoint storage across a full dedicated-server restart, and captures four screenshots. Linux x64 Xvfb CI **passed** in [run 46230442668](https://github.com/drakeg/wildblocks/actions/runs/46230442668), including independent beds, reciprocal presence, real native client interactions, server restart persistence and six screenshots; actual defeated-player graphical respawn and manual macOS packaged-build testing remain open.

## Sprint 3 — Saved multiplayer servers (planned)
Goal: WB-007 saved server selection, secure address validation and helpful connection failures. First slice adds credential-free named address list, selection and removal. Desktop on-demand status checking added; native live UI and multi-client acceptance remain pending; game mode remains administrator-controlled.

## Sprint 4 — Survival depth (candidate)
Refine WB-008 into a limited cooking/farming vertical slice, only after higher priority save, multiplayer and release issues are addressed.

## Release rule
Use [RELEASES.md](RELEASES.md) and [CHANGELOG.md](CHANGELOG.md). Patch releases fix reliability/security; minor releases deliver backward-compatible game features; major releases require intentional incompatible behavior/data changes with migration guidance. A sprint ending does not trigger a release.

## WB-006 graphical defeat follow-up (Nov 29, 2026)
Extend disposable two-client Electron QA to stage a nighttime server restart with low-health accounts away from their independently bound beds. Require real server creature defeat, authoritative respawn counter, restored health, matching renderer and server landing coordinates, unchanged inventory and screenshots. CI validation pending; natural creature targeting and rendering timing may require tuning. No packaged macOS acceptance or release approval is claimed.

## CI reliability follow-up (Dec 1, 2026)

PR #62's first build [run 46566807194](https://github.com/drakeg/wildblocks/actions/runs/46566807194) ran 120/120 unit and integration tests successfully on affected Linux runners, but native WB-002 graphical QA detected no keyboard movement on the first input sequence (Linux x64), and the Electron release asset CDN returned HTTP 618 while downloading SHA256 metadata during Linux ARM64 packaging. A focused CI repair retries genuine keyboard input only when it fails to move, with diagnostics and the original movement assertion preserved; packaging retries transient upstream download failures while retaining official runtime checksum verification and failing after three attempts. New PR checks must pass before these defects can be considered resolved; no new native or release-binary acceptance is claimed.

## Failed-pipeline repair (Dec 1, 2026)

PR #63 run 46585923992 exposed four newly reported transitive npm vulnerabilities (one critical in cross-spawn and three moderate in glob/minimatch/@electron/asar) and a two-client native graphical acceptance timeout after authentication. Refreshed the committed dependency lockfile using npm's compatible audit fixes, retaining the high-severity CI gate, and made WB-006 explicitly enter the gameplay screen before testing the actual targeted Woven bed. Local validation on Node 22: 120/120 automated tests, npm audit --audit-level=high (zero findings), npm run check and node --check passed. Linux Xvfb two-client gameplay and all packaging targets still require green CI before the repair is accepted.

PR #63 follow-up: the first native WB-006 CI run confirmed that both actual graphical clients bound their own beds and persisted them. The post-restart poll incorrectly required both native Electron windows to be active concurrently, even though Wildblocks intentionally pauses on window blur and the authoritative server attacks active players only. The graphical acceptance now exercises each foregrounded player in turn while both stay connected, checking real server creature defeat, respawn count, health, saved checkpoint and renderer landing. The separate server integration suite retains simultaneous-defeat coverage. Requires fresh CI verification.

CI Windows packaging follow-up: run 46596479861 passed the native graphical WB-006 test and six matrix jobs, but Windows repeated a deterministic Git Bash tar failure (Cannot connect to D: resolve failed) extracting the checksum-verified official Node ZIP. The release packager now invokes tar from its staging directory using the relative archive filename, avoiding Git Bash's remote-archive interpretation of a Windows drive colon. This preserves SHA-256 verification and artifact smoke testing; acceptance requires a new green Windows CI packaging run.

Windows archive extraction follow-up: run 46597034712 proved Git Bash's tar is GNU tar (not the native BSD tar) and refuses a ZIP file even with a relative filename. Explicitly invoke Windows built-in System32/tar.exe, using the staging working directory and the official checksum-verified archive. Fresh CI packaging is required to verify native Windows extraction and server smoke.

## Sprint 3 native saved-server acceptance (Dec 1, 2026)

WB-007 native integration follow-up: extend existing disposable two-client Electron QA to save each temporary localhost server with a label through the visible UI, assert credential-free saved storage, render/select its saved entry, perform the real desktop status check (compatible Survival server), and join through the normal Connect button. Repeat after the disposable dedicated-server restart to cover address changes, while retaining all WB-006 bed/respawn assertions. Screenshots include the saved-server list. Local syntax/unit tests and Linux Xvfb CI are required before marking acceptance complete; manual packaged client acceptance remains separate.

## Sprint 3 saved-server direct Join usability (Dec 1, 2026)

Add an accessible Join button to each credential-free saved server entry, reusing the existing validated Connect handler and its error reporting. This avoids a separate Select then Join step without changing address validation or storing passwords. Extend isolated two-client native QA so one account exercises Select + Join and the other exercises the new direct Join, both before and after server restart. Do not mark native acceptance verified until the full required CI matrix passes.

Native QA post-merge regression follow-up (Dec 1, 2026): main workflow 46599759499 exposed a two-client window focus race at the end of concurrent sign-in: one Electron client lost focus and became inactive while the second entered gameplay. Serialize only the initial login/enter-world assertions to respect exclusive native window focus; retain both simultaneous connected clients, independent checkpoint validation, gameplay, server restart and defeat/respawn assertions. A fresh Linux Xvfb run must prove the fix; no gameplay assertions are skipped.

## Sprint 3 — Saved server rename/removal acceptance (Dec 3, 2026)

WB-007 next slice adds an accessible Rename button to every saved-server row. It fills the existing name/address fields, focuses and selects the current name, and uses the existing Save action to update the entry in place, without persisting any credentials. Extend disposable two-client native Electron acceptance to verify one-row rename and no duplicate saved address, remove a temporary second entry while preserving the primary, and then check availability and join the original server. Existing bed/respawn acceptance remains enabled. Require local test/audit checks and the seven-job CI matrix before merging. Manual packaged app review remains outstanding.

### WB-007 native QA restart assertion repair (Dec 3, 2026)

PR #67 Linux Xvfb run 47139761321 failed at the second client startup after the dedicated-server restart. The native test incorrectly asserted that the saved-server list had exactly one entry, although the prior phase intentionally persisted the original saved address and the restarted server is assigned a new localhost port. This is expected persisted UI data, not a gameplay defect. Updated the test to assert that the current server address occurs exactly once with its renamed label and that the temporary removed entry is absent, while leaving older saved entries untouched. Both initial and restarted worlds must still complete all real interactions before CI approval.

## Sprint 3 WB-007 offline/recovery acceptance (Dec 3, 2026)

Extend the existing two-client isolated Electron QA to verify the real desktop status IPC reports `unreachable` for a saved localhost address with no listener; the Check control must recover from loading state, offer a clear offline message and remain usable. Remove that temporary offline entry through its visible button and confirm the primary server is unaffected before checking it online and joining. Allocate an unused TCP port dynamically rather than assuming a fixed port is free. Keep the existing server restart, bed binding and graphical defeat/respawn acceptance enabled. This tests actual GUI behavior rather than only a mocked fetch.

## WB-002 packaged client native acceptance harness (Dec 3, 2026)

Extend the existing isolated native save/restart and backup/undo acceptance runner to optionally invoke an explicit extracted client executable using `WILDBLOCKS_QA_PACKAGED_EXECUTABLE`. Require an absolute executable path with execute permission, omit the source Electron app argument, and preserve every existing QA assertion and disposable user-data directory. This enables actual package verification without changing regular source-mode Linux CI. The harness itself must pass local tests and CI before acceptance; platform-specific downloaded binaries remain unverified until executed with documented results.

### Mac graphical verification evidence (Dec 3, 2026)

Connected Apple Silicon Mac: source-mode `npm run qa:native:wb002` passed the real Electron save/relaunch, movement, food, backup restore/undo, second-world isolation and screenshots using a disposable profile. After building from `origin/main` commit `950d150`, macOS ARM64 `npm run package:release` succeeded and its bundled dedicated server passed HTTP/ready/save checks. Invoking the **packaged binary** directly through the new `WILDBLOCKS_QA_PACKAGED_EXECUTABLE` path passed the full WB-002 scenario with isolated screenshots under `build/qa-packaged-wb002-macos-arm64`. This is a local built executable, not a manually reviewed notarized package.

Separately downloaded the GitHub-published v0.13.1 macOS ARM64 client (original publication November 15). It launched and exposed the debug page, but the current QA fixture assertion failed: the running world seed was `wander-01` instead of disposable fixture `wb002-native-play`. That old release predates the current acceptance contract; its full save/restart assertions **did not pass** and this alone is not evidence of a new gameplay regression. Do not mark the published v0.13.1 binary as fully accepted. A future minor release must be built and tested against its actual download with version-matched acceptance before release signoff.

## WB-006 packaged client native multiplayer QA (Dec 3, 2026)

Extend the existing disposable two-client Electron acceptance runner to support `WILDBLOCKS_QA_PACKAGED_EXECUTABLE`, using the same absolute-path and execute-permission validation as WB-002. Both clients run from the **actual extracted binary**, each with its own temporary profile, and retain all existing native server join/rename/offline checks, reciprocal visibility, independent Woven bed bindings, full server restart and real creature defeat/respawn assertions. Default source-based CI remains unchanged. Require a full native test run on a packaged target before claiming release-binary acceptance. Never touch the default game profile or personal saves.

### WB-006 local packaged macOS ARM64 acceptance (December 3, 2026)

The locally packaged macOS ARM64 client from main 950d150 passed the complete two-client native WB-006 acceptance on the connected Apple Silicon Mac. Two disposable Electron profiles interacted with independent Woven beds, persisted checkpoints through a temporary server restart, and completed actual graphical defeat/respawn. Screenshots were saved under build/qa-packaged-wb006-macos-arm64. No personal profiles or world data were touched. This is not acceptance of a published download or Windows/Linux package.

## v0.14.0 release candidate — Sprint 2/3 milestone (December 3, 2026)

Prepare a backwards-compatible minor release consolidating WB-006 craftable personal respawn beds, WB-007 saved multiplayer server UX, save/quit reliability, updated Electron dependencies and cross-platform packaging fixes. Version package.json, package-lock.json, README current-game heading, native welcome menu, CHANGELOG and RELEASE-NOTES consistently. Gate publication on seven required CI jobs and post-merge release manifest verification. Existing v0.13.1 assets remain immutable. Isolated locally packaged macOS ARM64 WB-002/WB-006 acceptance is verified; published v0.14.0 download, Windows/Linux GUI and signed/notarized client acceptance require separate verification and must be explicitly documented.

## v0.14.0 released and first published-download QA (Dec 3, 2026 Pacific)

Release PR #72 automatically merged after 7/7 required CI jobs passed. Post-merge publication run 47278987036 succeeded; v0.14.0 is a public nondraft release. Verified all 11 nonempty package assets match the published checksum manifest's SHA256 values. Downloaded the actual macOS ARM64 client and verified its archive hash, then ran the full disposable packaged WB-002 and two-client WB-006 native Electron scenarios successfully against that downloaded executable, including actual movement, save/restart, restore/undo, independent Woven bed bindings and graphical defeat/respawn. Detailed evidence and remaining manual/platform limitations are in RELEASES.md. This establishes release-binary macOS ARM64 automated acceptance, but other OS/architecture gameplay remains in the backlog.

## Sprint 4 — WB-005 dependency updater guardrails (Dec 4, 2026)

Maintain Renovate as the configured dependency updater and enable weekly lockfile maintenance in its default schedule. Label dependency PRs, and require manual review for major version upgrades, especially changes to Electron and its native packager. Add regression tests proving that the workflow-run auto-merge gate honors the Renovate `requires-manual-review` label despite passing tests and remains eligible for ordinary changes. Preserve the seven-job cross-platform matrix and existing lockfile; do not downgrade packager due to an obsolete Dependabot run. **Acceptance:** local tests, audit, and all seven GitHub CI jobs. A subsequent *newly generated Renovate PR* and its CI must be observed before WB-005 may be marked fully done; config and test passes alone do not prove that external updater execution succeeded.
## Sprint 5 — MMO-style world expansion foundation (planned after WB-005, Dec 4, 2026)

**Goal:** Introduce a truthful, stable sense of place before increasing world size: WB-010 region/town/outskirts identification in the existing game HUD. Complete the active WB-005 dependency-policy check/merge first; retain the save-reliability and release gates from Sprints 1–4. WB-011 connected persistent overworld regions is next; cities and dungeons depend on those core transitions.

**WB-010 acceptance:** stable seed/position-derived region identifiers, consistent town/outskirts/wilderness labels in both play modes and native multiplayer, no save schema modification, tests for boundaries and restore, native screenshots, full platform packaging CI, postmerge `main`. Explicitly out of scope for the first slice: bigger terrain, independent world switching, dungeon loot, NPC economies, raid bosses. Expand those only through subsequent backlog stories, starting with one real connected-region travel workflow.

### WB-010 implementation slice — named regions

The first gameplay slice introduces `dist/zones.js` as a deterministic, read-only location classifier (existing town center, outskirts, and four named wilderness reaches). Both Creative and Survival HUDs display the current zone. Unit tests cover town/outskirts thresholds, all reaches, invalid coordinates, reload determinism and unchanged save snapshot. Extend the actual WB-002 native graphical test to assert a visible zone label. There are no new city blocks or independent maps yet; WB-011/012 are separately scheduled and require server-side transition/save architecture first. Verify native macOS and full seven-job CI before merging.

## Sprint 6 — WB-011 durable region persistence prerequisite (Dec 4, 2026)

Start with isolated region snapshots in `server/region-store.mjs`. Strong ID validation and atomic, fsynced writes protect against path traversal and partial replacement; stored worlds revalidate through the existing World.restore routine. Region data is separate from `server.json`, which remains untouched and authoritative for all current players. Unit tests demonstrate two independent persistent regions, reload, invalid-ID rejection, corruption detection and preservation of the old server file. This **does not yet expose travel**; subsequent Sprint 6 slices must build server-authorized transitions and one playable new region. See tasks/sprints/06.md for acceptance.

## Sprint 7 — WB-016 mobile input MVP (Dec 12, 2026)

**Goal:** Allow mobile browser play without needing hardware keyboard/mouse, preserving desktop keyboard/pointer behavior and all current saves/network API. First slice: D-pad move, drag-to-look, jump, mine, build, use, attack, eat, inventory, and pause, available on coarse-pointer active-play devices; buttons use existing gameplay key/mouse actions. Unit-test deterministic look math and action mapping; run full existing native desktop QA and seven-job CI. Android APK/PWA manifests and iOS/TestFlight are follow-up stories, not acceptance claims for this first slice. Review actual Android touch and responsive layout before treating mobile gameplay as production-ready.

## Sprint 8 — WB-016 Android debug APK proof (Dec 22, 2026)

**Goal:** Produce an installable Android debug build of existing Wildblocks using Capacitor 8, without touching world data or introducing paid tooling. Keep the web game's `dist/` source authoritative, add safe Android native project and reproducible sync, test 129+ Node cases, and extend the trusted PR auto-merge gate to require an Android APK build in addition to the existing seven platform/Docker checks. **Acceptance:** CI uploads a nonempty debug APK, test/audit pass, original desktop/native checks green, and merged-main repeat build. **Not accepted yet:** physical device gameplay, signed store binaries, multiplayer through Android WebView, iOS/TestFlight. Preserve current mobile UX backlog for the next playable testing sprint.

**Sprint 8 CI repair (Dec 22):** The initial Android runner failed before compilation because setup-android@v3 requested deprecated SDK package `tools`; migrated to setup-android@v4 (which skips retired `tools`) and setup-java@v6. This fixes the SDK initialization prerequisite; actual APK compile success still requires a new green CI run.

**Desktop packaging follow-up:** Secure plist 5.0.1 replaces its default ESM import with named exports. Electron packager 20.3.1 still uses `import plist from`, failing Linux ARM64 packaging despite passing unit tests. Add a tightly scoped postinstall compatibility rewrite of those statements to namespace imports, leaving the fixed parser unmodified. Acceptance requires full cross-platform native packaging plus Android APK success.

**CI runner availability (Dec 22):** Prior Android PR matrix passed Windows, Linux, portable-server, Docker and new Android debug APK; both macOS 15 jobs remained queued despite successful earlier main runs. Migrate to GitHub-supported macos-26 and macos-26-intel standard runners, preserving exact target architectures and full gate. Verify a fresh CI run before merge; do not claim macOS binary validation while queued.

**WB-016 dependency maintenance (Dec 22):** Renovate plist 5.2.2 PR #91 was blocked by overly strict postinstall test pinning exactly 5.0.1. Validate installed 5.x equals the exact override and keep Electron ESM compatibility rewrite; test npm ci, audit, desktop package and CI. Do not accept an unexpected major version.

**Dependency consolidation (Dec 22):** Combined compatible patch/minor maintenance from Renovate #89 (Gradle 8.14.9), #90 (Android Gradle Plugin 8.13.2), #91 (plist 5.2.2 plus ESM packaging compatibility), and #92 (AndroidX AppCompat 1.8.0) into #91 to avoid four duplicate full cross-platform CI workflows. Merge only after package, Android APK, native graphical and server CI pass. Preserve signed release policy and iOS simulator PR #88 separately.

**Runner queue recovery (Dec 22):** GitHub canceled macos-26 Apple Silicon jobs without assigning a runner after 15 minutes; macos-26-intel runs passed. Cross-package macOS ARM64 on the available Intel hosted image with an explicit, validated architecture override. Verify official ARM64 Node download SHA and Mach-O architecture via `file`; test the bundled server source on host Node with explicit cross-run disclaimer. Native macOS ARM64 test remains separate; do not report the ARM64 runtime executed on Intel. Preserve all required CI gates.

## Sprint 9 — WB-016 iOS Simulator build (Dec 22, 2026)

**Goal:** Add a reproducible iOS/iPadOS project using Capacitor 8 and Swift Package Manager, sharing Wildblocks source and worlds without changes to server protocol. Build an unsigned iOS Simulator `.app` in CI. The local Xcode 27.3 generic iOS Simulator compilation succeeded without signing, but no simulator runtime/device was installed; physical gameplay, save/export, remote multiplayer and TestFlight remain untested. A macos-26 runner queued then was canceled after 15 minutes without assignment; move this job to available macos-26-intel.

**Dependency consolidation (Dec 22):** PR #91 merged Gradle, Android Gradle Plugin, plist and AndroidX updates; iOS is rebased onto that tested `main` without repeating version changes.

**Runner queue recovery (Dec 22):** The macos-26 Apple Silicon runner failed to receive a machine after 15 minutes. Cross-package macOS ARM64 from macos-26-intel with explicit validated architecture override, SHA256-verified native ARM64 runtime and Mach-O architecture inspection. Smoke bundled files using host Node with a clear cross-execution limitation, preserve real ARM64 acceptance.


## Sprint 10 — WB-009 and WB-019 first foundations (Dec 26, 2026)

**Goal:** Begin the requested advanced construction and weather roadmap while keeping legacy worlds and authoritative multiplayer secure. Do not preempt failing CI, release gates, or loss-of-save fixes. Scope this PR to independent, testable data-model foundations; separate PRs must make them playable.

**Included in this PR:**
- WB-009: validated immutable trigger definitions for pressure plates and push-buttons; bounded target distance, action whitelist, entry detection, cooldowns and commands without world mutation.
- WB-019: deterministic climate-sensitive clear/cloud/rain/storm/snow periods from world seed and authoritative tick, with no wall-clock dependence.
- Automated tests for safe trigger evaluation, validation, cooldown, and reproducible weather. The focused tests ran locally on Node 22, **5 passed, 0 failed**. Full repository CI and native packaging remain to be verified.
- User-requested WB-017 motorized craftable vehicle and WB-018 fireworks acceptance criteria entered into the backlog.

**Explicitly not implemented:** no recipes, craftable trigger blocks, engine wiring, world-save changes, rain graphics, physical vehicle, firework effects, weather/audio UI or server integration. A pure model cannot be advertised as shipped gameplay.

**Next playable slices (in priority order):**
1. Make a pressure plate/button craftable and placeable, link to a door/light through clear UI, persist trigger definitions, and enforce activation on the authoritative server. Verify two-client pressure plate and push interactions, no spoofed coordinates and save/restart.
2. Connect weather tick and seed to local/server world states and saves; render lightweight cloud/rain/snow/storm atmosphere with visual/accessibility settings; test deterministic restarts and two-client agreement.
3. Prototype motor + wheel + axle + chassis recipes and one drivable cart, then add fuel and upgrades.
4. Implement in-game-only fireworks visual effects and craftable launcher; automate launches using WB-009 with rate limits and reduced-flash support.

**Definition of done:** Every user-facing story needs complete gameplay interaction and real workflow tests, not just model assertions. All nine platform CI gates must remain enabled and green, with native/device testing explicitly reported.

## Sprint 10 continuation — first visible weather feedback (Dec 26, 2026)

- Gameplay now computes deterministic weather from the active world's numeric seed and existing local/remote Survival clock. Conditions appear in the in-game survival HUD.
- Weather conditions modify sky tint, sunlight/ambient intensity and fog visibility. Clear, cloudy, rainy, stormy and snowy conditions have distinct presets; no new storage fields or network messages were introduced.
- Added automated tests for each weather presentation, bounded fog/light outputs and invalid inputs.
- **Still outstanding:** actual rain/snow particles, weather audio, configurable local climate and multiplayer biome settings, configurable accessibility and device performance, native screenshots and manual play. Do not describe this as a completed weather system.
- **Verification pending:** full Node tests/checks/audit and nine native GitHub CI gates.
- Next weather slice should add capped precipitation particles with roof occlusion and reduced-effects settings, then safe climate control. Continue the previously scheduled trigger-to-door playable integration.


## Sprint 10 continuation — WB-009 playable pressure plates (Dec 26, 2026)

**Goal:** Make the first inexpensive, player-craftable trigger operate a real door in single-player and self-hosted multiplayer, reusing the current save format and game systems.

**Implemented in PR:** Survival recipe yields two timber pressure plates from 3 boards + 1 slate; Creative provides the block without cost. Material 34 can be placed on a solid block and gathered again; world edits, inventory and existing door states persist through normal snapshots. A player standing on the plate activates the nearest door within 8 Manhattan blocks, with no wiring required. A shared set of occupied plates prevents repeat activations from standing still or from multiple players. Walking off and returning allows another activation. Server evaluation uses the validated server-side player positions, not arbitrary client trigger messages; existing doorway occupancy protection prevents closing on players. Client adds a distinguishable block appearance and an original icon.

**Tests added:** crafting resource consumption, activation/debounce, simultaneous players, invalid vertical contact, removed plate, door obstruction and snapshot restore. CI / platform packaged acceptance must still be verified. No tests may be claimed green until actually run.

**Limitations:** This is the simple automatic nearest-door slice, not a configurable link UI, wired circuitry, timers or buttons. The plate is a walkable full voxel with a patterned upper surface; low-profile collision/shape and high-fidelity animation are future UX work. Do not advertise customizable circuit logic yet.

**Next:** Verify CI and native gameplay/graphics, then add player-selected links and push buttons, followed by timers. Preserve server authority and world saves; investigate weather particles in a separate WB-019 slice.


## Sprint 10 continuation — WB-009 push button interaction (Dec 27, 2026)

**Goal:** Add a second playable, inexpensive advanced craft using the existing protected interaction system.

The new timber push button uses 2 boards + 1 slate to craft 3 devices, available without rare ore or a special station. A player places a button as a voxel and uses R/right-click while pointing at it to toggle the nearest door within eight blocks. The local UI and dedicated server both use authoritative raycast hit information. Server rejects inactive players and missing/blocked doors. Existing world snapshots persist button blocks and door states without a format bump. Old inventory/chest array sizes remain accepted.

Tests added for crafting, repeated use, invalid/removed targets, occupied doors, and saved world restoration. **Full CI, native GUI and server HTTP end-to-end acceptance remain unverified**. This slice provides automatic nearest-door selection, not explicit target links, low-profile wall-mounted buttons or advanced timer logic.

Next prioritized slice: selectable device links with ownership validation and persistence; timers after links. WB-019 precipitation visuals remain in backlog. Do not call this released until verified platform CI and native gameplay testing.


## Sprint 10 continuation — explicit device-to-door links (December 28, 2026)

**Goal:** Let players choose which nearby door a pressure plate or push button controls instead of being limited to the closest one.

**Implementation:** While aiming within 5 blocks of a placed plate/button, press **Shift+R** to select a target door. Successive uses cycle among nearby doors (nearest first) and then back to automatic nearest-door behavior. Each link is capped to Manhattan distance 8, at most 256 configured links per world, and can target only a real timber door. Both plate step and button R/right-click activation honor selected targets. Removing source or target clears the connection. Snapshot version stays 1; older worlds without `deviceLinks` load in automatic mode. Multiplayer `POST /api/link` requires a signed-in, active player and uses the server-side raycast, ignoring client-supplied world coordinates. In-game targeting prompt and toast provide feedback. Link selection is available to all authenticated players; per-player edit ownership is future policy work.

**Verification:** Isolated MacBook Pro checkout, Node 22.23.4: `npm test` passed 162/162 and `npm run check` exited 0 before the new HTTP test was added. New production HTTP test subsequently passed 1/1, validating unauthenticated and inactive rejection, forged coordinates ignored, target selection, live push-button action and persistence across server restart. Full suite should be rerun after the final commits; native package compilation and gameplay GUI acceptance remain pending. No CI gate weakened.

**Next:** Native playable Shift+R and tablet control QA, visual linked-door indicator, ownership/delegation and simple timers. Avoid claiming this feature released until packaging and CI pass.

**Final focused verification (Dec 28):** On the authorized MacBook Pro, isolated temporary checkout of branch at HEAD: `npm test` passed **163/163**, and `npm run check` returned exit 0 (syntax and README badges). Real HTTP `/api/link` exercise included. These do not replace the required GitHub Actions native build matrix or hands-on GUI testing.
