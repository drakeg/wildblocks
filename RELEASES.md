# Download and run Wildblocks

Get the game and dedicated server from **[GitHub Releases](https://github.com/drakeg/wildblocks/releases/latest)**. Download a package under **Assets**, rather than GitHub's automatically generated source-code archive.

| Your computer | Client package | Standalone server package |
| --- | --- | --- |
| Mac with Apple Silicon (M1 or newer) | `Client-…-macos-arm64.zip` | `Server-…-macos-arm64.zip` |
| Intel Mac | `Client-…-macos-x64.zip` | `Server-…-macos-x64.zip` |
| Windows 64-bit (Intel/AMD) | `Client-…-windows-x64.zip` | `Server-…-windows-x64.zip` |
| Linux Intel/AMD 64-bit | `Client-…-linux-x64.tar.gz` | `Server-…-linux-x64.tar.gz` |
| Linux ARM64 | `Client-…-linux-arm64.tar.gz` | `Server-…-linux-arm64.tar.gz` |

All standalone packages include their runtime; players and server administrators do not need to install Node.js. The smaller `Server-…-portable.zip` instead requires Node.js 24.22.1 or later in the Node 24 line. Keep each extracted folder intact.

## Client

- **macOS:** extract the ZIP and move `Wildblocks.app` to Applications. These early builds are ad-hoc signed, not Apple notarized. If macOS blocks opening it, review the download and use System Settings → Privacy & Security → Open Anyway.
- **Windows:** extract the ZIP and run `Wildblocks.exe`. The app is not Authenticode signed, so Windows may show an unknown-publisher prompt.
- **Linux:** extract with `tar -xzf Wildblocks-Client-…tar.gz`, then run `./Wildblocks`. Use a desktop session with working graphics drivers. The standard Electron/Chromium system library and sandbox requirements apply.

Choose Singleplayer, Multiplayer, or Host a Server. Players joining a server use the administrator's mode. Accounts belong to each server; singleplayer needs no login. The game uses original code and independently licensed assets.

## Dedicated server

1. Extract the matching **Server** package to a writable folder.
2. Edit `server.config.json`: set `mode` to `survival` or `creative`, choose your port and seed, and set `host` to `0.0.0.0` if friends will connect over your network. The default `127.0.0.1` permits only this computer.
3. Start `Start-Server.command` on macOS, `Start-Server.cmd` on Windows, or `./Start-Server.sh` on Linux.
4. Join from the client using the server's address, for example `192.168.1.20:4182`. Each friend creates an account on that server.
5. Type `stop` in the console to save and shut down. Back up the `server-data` directory before upgrading; retain your configuration and world data when replacing program files.

For system services, TLS, configuration and network setup, see [SERVER.md](SERVER.md). The standalone service runs independently of the game client. Existing worlds retain their administrator-selected mode and terrain generation.

## Verify downloads

Each release includes `SHA256SUMS.txt`. On macOS run `shasum -a 256 <file>`; on Linux run `sha256sum <file>`; on Windows run PowerShell `Get-FileHash <file> -Algorithm SHA256`. Compare with the matching entry.

## Build and publish

Node.js 24.22.2 and `npm ci` install the pinned build environment. Run `npm run check`, `npm test`, then `npm run package:release` on a supported target OS/architecture. Output goes to `build/artifacts/`. Packaging downloads official Electron and Node runtimes and verifies the Node checksum.

GitHub Actions tests and builds on five native runner configurations, then publishes a release only after **all** packages succeed. Pushing a new `package.json` version to `main` publishes `v<version>` with client/server downloads, the portable server, and checksums. An existing version's downloads are preserved. A matching version tag or manual Actions run can also trigger the workflow. Failed builds remain visible in Actions and never publish a partial release. To fix an already published package, bump the version rather than replacing its downloads.

Packages are portable distributions, not auto-updating installers. Native build and server tests do not replace playing the client on every supported OS; graphics and desktop integration may vary.

## Maintainer release record

Copy this checklist into the release PR or sprint evidence. A blank check is unverified, not an assumed pass.

- [ ] Record version, source commit, PR head and release/tag URL. Ensure package.json, lockfile, menu and release notes agree; preserve published downloads. `npm run check` enforces the visible menu version matching package.json.
- [ ] Run relevant focused tests, full tests, syntax checks and dependency audit. Record counts, failures and accepted limitations; check CI for the actual head.
- [ ] Confirm native builds for macOS arm64/x64, Windows x64, Linux arm64/x64, plus the portable server. Record the packaging workflow URL and all job conclusions.
- [ ] Confirm all 11 package assets and SHA256SUMS.txt are uploaded and nonempty. Compare every manifest row with its asset digest. If packages are downloaded, also hash those downloaded bytes; metadata comparison alone does not claim a local launch.
- [ ] Record manual platform coverage separately: actual OS, app version, disposable test profile, steps and observed result. Include launch, world selection, save/restart, backup restore/undo and normal exit. Note untested platforms.
- [ ] Test error recovery relevant to changed behavior. For exit changes, verify failed save keeps the game/server open, return/export is available, and retry succeeds after recovery.
- [ ] Keep user saves untouched. Document migration and backup/export instructions and unresolved limitations in release notes. Link remaining stories instead of silently closing them.
- [ ] Record a release decision and reviewer. A merge does not establish successful publication or manual gameplay verification.

### 0.13.0 baseline

[Release](https://github.com/drakeg/wildblocks/releases/tag/v0.13.0) · source `314145959f89db6cb30ede57008a67c09f15fc80` · [successful packaging run](https://github.com/drakeg/wildblocks/actions/runs/42562606693).

On November 9, 2026, all 11 packages were uploaded and nonempty; all 11 checksum rows matched the GitHub asset digests. Preparation had 78 passing automated tests. Native macOS checks observed world creation/switching and saved inventory/hunger display. Exact-position restart and full visual backup restore/undo remain open in WB-002; Windows/Linux manual gameplay was not verified. The release is already published. See [Sprint 1](tasks/sprints/01.md) for evidence and current follow-up status.

### Packaging network and Windows archive handling

Native server bundles download an official pinned Node.js runtime and verify it against the official distribution checksum manifest before packaging. The build retries transient download failures; Windows ZIP extraction uses the runner's bsdtar. If the official distribution is unreachable, the build still fails rather than distributing an unverified runtime. Review the actual matrix logs before publishing or claiming platform support.

## Optional WB-002 native desktop acceptance (maintainers)

Run `npm ci` and `npm run qa:native:wb002` on a machine with a graphical desktop session, Node 24 and Electron support. The QA runner creates its **own temporary Electron profile**, seeds two disposable local world slots, uses real game keyboard input to move and turn, saves and quits, fully relaunches, confirms movement/facing persistence, eats food, and verifies the UI's backup restore and undo controls. It writes five screenshots to `build/qa-native-wb002/` (override with `WILDBLOCKS_QA_OUTPUT`) and deletes the temporary profile afterward. It never opens the human user's normal Wildblocks profile or worlds. The script requires a graphical session. The Linux x64 packaging job runs it under Xvfb as a separate required native-renderer smoke, and uploads screenshots as an artifact; this disposable CI process uses `WILDBLOCKS_QA_NO_SANDBOX=1` because the hosted runner lacks a configured Electron SUID sandbox helper (normal desktop security settings are unchanged); `npm test` alone does **not** verify this acceptance. Native macOS acceptance and visual review remain separate. Recorded evidence: [Linux x64 graphical Electron/Xvfb acceptance run 46229042059](https://github.com/drakeg/wildblocks/actions/runs/46229042059), artifact `native-wb002-qa-screenshots` (five frames). Real movement, restart, inventory/hunger/crop state, restore/undo and second-world assertions passed; screenshots were visually reviewed. Packaged macOS/Windows client checks and full WB-006 gameplay remain outstanding. Record screenshots and any failed assertions before checking off platform-specific acceptance.

## Optional WB-006 two-client native desktop acceptance (maintainers)

Run `npm ci` and `npm run qa:native:wb006` in a graphical desktop session. This starts two separate Electron user-data profiles and one temporary localhost Survival server with isolated sample accounts (no actual player credentials). The script signs both into the graphical client, drives the R-to-bind-bed UI, checks independent saved checkpoints and each player's peer visibility, quits both clients, restarts the disposable dedicated server, and signs back in to verify persisted bed bindings. Screenshots are saved under `build/qa-native-wb006/`. It cleans up temporary profiles and server data. Linux x64 CI runs this under Xvfb with scoped software WebGL/no-sandbox flags; neither flag affects normal production clients. Verified [Linux x64 CI 46230442668](https://github.com/drakeg/wildblocks/actions/runs/46230442668), artifact `native-wb006-qa-screenshots` (six images); visually inspected bound-bed and restarted-client screenshots. This smoke does not simulate defeat and cannot alone approve WB-006's graphical defeat/respawn or packaged macOS release checks.

### WB-007 native saved-server QA

The disposable two-client `npm run qa:native:wb006` workflow also tests the saved multiplayer server UI: it names and saves each temporary address, confirms saved list selection without stored passwords, probes the running Wildblocks server through the desktop status control, and joins through the normal UI. It repeats after a dedicated-server restart and stores a `00-*-saved-server.png` screenshot for each client. This is Linux Xvfb automated graphical acceptance when its CI job passes, not manual validation of packaged client builds.

Saved multiplayer entries now provide a direct **Join** button alongside Select, Check, and Remove. Native two-client QA verifies both the direct action and the existing Select + Join path with temporary localhost servers. No passwords or tokens are retained in saved addresses.

### Saved server name editing

In the Multiplayer menu, each saved address has **Rename**, **Join**, **Check** (desktop) and **Remove** actions. Rename preloads the current name and address; edit the name and choose **Save this server** to update the existing entry without creating another. Credentials are never saved. The optional disposable two-client native QA also checks rename and remove without touching real accounts or save directories. Automated Linux Electron acceptance does not replace testing downloaded macOS/Windows client packages.

### WB-007 offline saved-server test

The opt-in disposable two-client native Electron QA now checks a saved address with no active listener using the real desktop status IPC, verifies an explicit offline status, removes the offline entry, then verifies the real online server and joins. A dynamically allocated unused port replaces the previous fixed-port fixture. Screenshot artifacts include `00-*-offline-server.png`; this remains automated Linux graphical evidence, not a downloaded-client manual pass.

## Optional WB-002 packaged desktop acceptance (maintainers)

To run the complete native WB-002 save/restart, movement, food and backup/undo scenario against **an extracted client package**, install the repository's dependencies with `npm ci` on a desktop with Node 24+, then set `WILDBLOCKS_QA_PACKAGED_EXECUTABLE` to the **absolute executable path** before invoking `npm run qa:native:wb002`:

- macOS: `WILDBLOCKS_QA_PACKAGED_EXECUTABLE="/path/to/Wildblocks.app/Contents/MacOS/Wildblocks" npm run qa:native:wb002`
- Linux: `WILDBLOCKS_QA_PACKAGED_EXECUTABLE="/path/to/Wildblocks" npm run qa:native:wb002`
- Windows PowerShell: `$env:WILDBLOCKS_QA_PACKAGED_EXECUTABLE="C:\path\to\Wildblocks.exe"; npm run qa:native:wb002`

The runner validates that the executable exists, starts the **packaged client directly** (without passing the repository root as an Electron app argument), and uses a fresh temporary user-data directory. All source-mode state/restart assertions and screenshots remain active; it never opens the human user's default game profile. Run downloaded-package verification on the intended actual OS/architecture, record source/release hash and the screenshot/result evidence. CI's source-based Linux Xvfb acceptance is **not** equivalent to this optional packaged-client check, and this feature does not claim a manual release acceptance pass.

### WB-002 local macOS ARM64 packaged client acceptance

**Verified on connected Apple Silicon Mac, Dec 3, 2026:** built the client from main `950d150` using `npm run package:release`, then ran `qa:native:wb002` with `WILDBLOCKS_QA_PACKAGED_EXECUTABLE` pointing to the generated `Wildblocks.app/Contents/MacOS/Wildblocks` and output isolated screenshots to `build/qa-packaged-wb002-macos-arm64`. The full movement, save/quit/relaunch, food, restore/undo, and second-world assertions passed. No existing user saves were accessed. This is verification of a **locally built v0.13.1-versioned package**, not the original published asset or a notarized download.

**Published release limitation:** A separately downloaded published `v0.13.1` macOS ARM64 archive launched but failed the current disposable-fixture assertion (world seed `wander-01` instead of `wb002-native-play`), because that older release does not satisfy the newer QA fixture contract. The published archive has **not** passed the full current native acceptance and must not be marked verified. Preserve the original released binaries; evaluate a future versioned release with a matching test suite.

## Optional WB-006 packaged multiplayer acceptance

On a desktop with Node 24+ and repository dependencies installed, extract the target client package and point `WILDBLOCKS_QA_PACKAGED_EXECUTABLE` at its **absolute client executable path** (the same paths documented above for WB-002). Run `npm run qa:native:wb006`. The two-client QA launches the real packaged executable twice using separate disposable profiles and a temporary local multiplayer server, drives the native saved-server UI, checks two independent bed checkpoints and real defeat/respawn after a dedicated-server restart, captures screenshots, and deletes the temporary profiles. Neither the server data nor client accounts are real. The standard CI still runs source-based Linux Xvfb acceptance; packaged client testing is a distinct release evidence requirement.

WB-006 packaged client test evidence (December 3, 2026): locally built macOS ARM64 Wildblocks.app from 950d150 passed the full disposable two-client graphical test, including bed binding, server restart and both-player defeat/respawn. Screenshots: build/qa-packaged-wb006-macos-arm64 on the connected test machine. Published release assets and other operating systems remain unverified for this particular scenario.

### v0.14.0 published release verification — December 3, 2026 (Pacific)

- Release: https://github.com/drakeg/wildblocks/releases/tag/v0.14.0; source merged `038f72f` (PR #72). Post-merge GitHub Actions run `47278987036` completed successfully, including publication.
- **All 11 expected client/server archives are nonempty**, with `SHA256SUMS.txt` also published. Independently compared all 11 manifest rows with the actual GitHub asset `digest` fields and nonzero sizes; **11/11 matched**. This metadata-to-manifest verification does not mean all 11 archives were downloaded and executed.
- **One actual download hash verified:** downloaded `Wildblocks-Client-0.14.0-macos-arm64.zip` from GitHub Releases to an isolated temporary folder on an Apple Silicon Mac. `shasum -a 256 -c` returned OK against the published checksum list (SHA256: `f1eafc6a2c9d9f6137f0dabecd7388860392873cba0fdb3cdc9440037b09a27a`). Extracted the archive without overwriting existing app installs.
- **Published macOS ARM64 binary WB-002: PASS.** The actual extracted `Wildblocks.app/Contents/MacOS/Wildblocks` was launched with a disposable user-data directory using `WILDBLOCKS_QA_PACKAGED_EXECUTABLE`. The native graphical acceptance verified keyboard movement, saved exact state after full exit/relaunch, inventory/hunger/crop fields, real food consumption, UI backup restore/undo and unchanged second world. Screenshots: `build/qa-published-v0140-wb002-macos-arm64` on the test machine.
- **Published macOS ARM64 binary WB-006: PASS.** Two independent actual packaged Electron clients used separate temporary profiles and accounts against one disposable Survival server; both bound independent Woven bed checkpoints with real R interactions, retained their own positions after full server restart, and passed real graphical creature defeat and bed respawn, with inventory preserved. Screenshots: `build/qa-published-v0140-wb006-macos-arm64` on the test machine.
- **Remaining limitations:** These are automated graphical package tests, not human acceptance of the entire game. macOS Intel, Windows and Linux graphical downloaded-client testing remains open. The macOS application is ad-hoc signed, not notarized; Windows is not Authenticode signed. Existing saves were never touched. No migration or reset was performed. Record those outstanding platform checks for the next release cycle, not as implied passes.

### WB-010 initial zone identity (post-v0.14.0 development, not released)

New worlds and legacy saves may display deterministic town-center, settlement-outskirts and wilderness-region names in both Survival and Creative HUD. The display uses the existing town locations and player position; there is no save migration, change to blocks, multiplayer authority, or world-size increase. This is a first navigational affordance, **not** connected zones, new cities, dungeons or raids. Those are separate future milestones in WORLD_EXPANSION.md and must not be shown as released until implemented and play-tested.

### WB-011 region persistence foundation (post-v0.14.0, unreleased development)

`RegionStore` can independently validate, save and reload region World snapshots under a dedicated `regions/` folder using atomic temporary writes (0600 Unix file permissions; Windows follows its folder ACLs). Legacy `server.json` and all current accounts/saves are untouched. There is no player travel, region streaming, new city, dungeon, or raid in this first prerequisite; do not advertise them as shipped until actual in-game integration passes native and server integration acceptance.

### WB-016 touchscreen input (under development, **not** v0.14.0 download content)

Coarse-pointer gameplay receives a directional pad, mobile action buttons and touchscreen swipe-to-look without changing world snapshots, the hosted server API, or desktop input. No APK, AAB, IPA or verified mobile device build exists from this slice. Mobile play and accessibility acceptance remain pending Android/iOS tests.

### WB-016 Android debug package (post-v0.14.0 development; not a public release)

The Capacitor Android native project uses the existing tracked `dist/` browser game, Android API 24+ and debug-only APK packaging. The native test artifact is built by the `Android debug APK (unsigned test package)` CI job using JDK 21 / Android SDK 36. The debug APK may carry the Android development debug signature, but is **not** signed for app-store distribution or published as a versioned release. Physical device touch gameplay, mobile persistence, secure multiplayer and Android performance remain unverified until executed. Store credentials never enter CI. Existing v0.14.0 release downloads must remain untouched.

**Security note:** Android uses the platform's normal HTTPS restrictions; cleartext HTTP is not enabled in the Android manifest. A standalone mobile app cannot join arbitrary HTTP-only LAN multiplayer servers without deliberate secure connectivity/CORS work. This PR does not relax cross-origin or TLS restrictions. Local world data remains inside the WebView app sandbox; uninstalling may remove it. Explicit real-device export/import testing remains a prerequisite to production release.

**Pending WB-016 toolchain upkeep:** Gradle 8.14.9, Android Gradle Plugin 8.13.2, AndroidX AppCompat 1.8.0 and secure plist 5.2.2 are grouped into a dependency PR; this does not modify existing published 0.14.0 assets and is not a new app-store release.

### WB-016 iOS Simulator development build (post-v0.14.0, not a public iOS release)

The Capacitor 8 SwiftPM native iOS project mirrors the `dist/` gameplay bundle and uses the same bundle ID as the Android debug package. Xcode 27.3 on an authorized Mac successfully built the unsigned generic iOS Simulator target (no account or paid signing). The CI simulator build will upload an `.app` ZIP if successful; this cannot be installed on a physical iPhone and is not an IPA, App Store, or TestFlight release. Device tests, sandbox save/export, touch UX, and HTTPS/CORS multiplayer checks remain pending. Existing desktop v0.14.0 downloads are unaffected.


## Pending / unreleased WB-009 pressure-plate feature

The first automated-door trigger is under PR review. It adds a craftable pressure plate that opens or closes the nearest door within eight blocks when stepped on. No version bump or release assets have been published. Before release, require all normal CI jobs, server and native GUI walk-on/step-off interaction verification, save/restore, two-player debouncing, and old-inventory compatibility. Do not claim this item is shipped while the PR is open.


## Pending / unreleased push button follow-up

A WB-009 PR adds a 3-button crafting recipe and click-to-toggle interaction with nearby doors. This is not yet a release. Require normal CI and native/multiplayer hands-on verification before publishing or claiming feature acceptance.
