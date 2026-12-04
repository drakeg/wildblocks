## Unreleased

## 0.14.0 — 2026-12-03

- WB-007: Native saved multiplayer servers support credential-free names, selection, direct Join, Rename, removal, on-demand desktop status checks, and explicit offline results. Tested through real two-client Electron interactions.
- WB-006: Woven beds can be crafted and assigned as individual Survival respawn checkpoints, including authoritative multiplayer persistence, safe camp fallback, and two-client graphical defeat/respawn tests.
- WB-002: Added optional actual packaged-client acceptance for local save/restart, inventory and crop state, food consumption, reversible backup restore/undo and world isolation.
- Release reliability: fixed official Node runtime packaging on Windows; refreshed dependency security and added resilient network retries without weakening checksum verification.
- Tests: 120 automated checks, Linux native Electron acceptance, and local macOS ARM64 packaged binary QA for WB-002/WB-006; Windows/Linux packaged GUI manual validation remains open.

- WB-003: Keep the authenticated server session alive until the logout save succeeds; failed disk writes can be retried without losing the player's access. Add a temporary-directory HTTP failure/recovery test.

- Fix the welcome screen displaying 0.13.0 when the published package is 0.13.1; require displayed and manifest versions to match in CI before future releases.

- WB-003: Multiplayer sign-out no longer silently ignores failed final saves or logout requests; shows an actionable error without claiming the account signed out. Includes regression tests for checkpoint ordering and failures.

- WB-006: Correct multiplayer defeat/respawn notice to distinguish a valid personal bed landing from camp fallback, while preserving inventory and server authority. Native two-client R-to-bind-bed acceptance verified using disposable profiles on November 26.

- WB-007: Add explicit desktop-only Wildblocks server availability checks with protocol validation, network timeouts, no redirects and informative online/offline results. Browser checks remain unverified rather than reporting false offline status.

- WB-007: Add credential-free named saved multiplayer server addresses with selection, removal and bounded local storage; reject URLs containing credentials or unexpected path/query data. Online/offline status remains upcoming.

- Release packaging: extract the official Windows Node.js runtime ZIP using Windows bsdtar instead of the PowerShell Expand-Archive path that failed on a hosted Windows runner; retry transient official runtime download failures more robustly while keeping SHA-256 verification.

- WB-006: Added craftable Woven beds, persistent personal respawn checkpoints and server-validated bed interaction, with safe camp fallback when a bed is removed or blocked.
- Replaced the full-cube bed placeholder with a low-profile, four-way oriented timber frame, woven quilt and pillow model. Updated the recipe instructions to explain bed respawn binding.

## 0.13.1 — 2026-11-14

- WB-003: Desktop quit now requires explicit save success. Failed saves and timeouts keep the game and hosted server open, with return/export guidance and a retry option. Native menu transitions also report checkpoint failures instead of leaving rejected promises unhandled.
- Added regression coverage for atomic backup restoration when storage is full, including undo and isolation of a second world.
- Updated Electron to 45.3.2 and refreshed CI's Node.js 26.13.1 runner for packaging; bundled dedicated-server Node.js runtime remains unchanged.
- WB-004: Added a repeatable maintainer release checklist and a 0.13.0 evidence record.

## 0.13.0 — 2026-11-08

- Added named singleplayer worlds with independent saves, modes, player locations and progression.
- Added a world-selection screen with save dates, rename, and new-world name/seed/mode controls.
- Preserve legacy saves as “My first world”; imports create a separate world instead of replacing the current one.
- Create a session-start backup before playing an existing world. Restore swaps the current save into the backup, allowing an immediate undo. Backups are local to this device; exported files remain the way to keep an external copy.
- Storage failures preserve the previous durable save and prevent normal menu transitions that would discard unsaved progress.

## 0.12.0 — 2026-11-03

- Added hunger, food consumption, food-gated healing, and gradual starvation with a one-health floor. Hunger stops while inactive or in Creative.
- Added wild seed/berry drops, craftable Timber hoes, tilling, four crop growth stages, physical grain/seed harvests, and a Farming skill.
- Added furnace-baked bread, raw grain and berries, original item icons, food tooltips and Q/right-click eating.
- Added server-validated farming/eating, atomic item consumption, duplicate-harvest protection and saved hunger/crop growth.
- Migrated old inventories, skills and chest contents without adding starting resources or resetting terrain/locations.

## 0.11.0 — 2026-10-29

- Added craftable two-block doors, transparent framed windows, timber tables/chairs, glass, and 27-slot shared storage chests.
- R/right-click opens containers and operates doors; Shift-right-click builds against them. Closing doors checks player clearance.
- Added container/backpack transfer screen with whole-stack or single-item moves. Chests must be empty before removal.
- Town crates open for loot, retain partial contents, and refill three hours after becoming empty. Mining drops remaining loot exactly once.
- Added server-authoritative container sessions, reach/line-of-sight checks, atomic transfers and persistent contents. Furnished towns generate only in new worlds; existing saves retain their layouts.
- Validation: 64 automated tests including competing multiplayer transfers, restart persistence, blocked/remote access, conservation, doors and legacy saves. Visual browser testing was blocked by the browser origin approval gate.

## 0.10.1 — 2026-10-28

- Single-player saves/exports now store and restore player coordinates and facing instead of always returning to camp.
- Multiplayer sign-out/normal exits flush a server-validated position checkpoint to disk; saved facing is restored too.
- Normal native quit/window close waits for the final renderer checkpoint before stopping a hosted server.
- Blocked saved positions recover nearby when possible. Older saves without coordinates continue from camp until the first new save.

## 0.10.0 — 2026-10-28

- Torches attach to block faces without occupying a voxel. Mining the support drops attached torches for normal walking pickup; older torches migrate on load.
- New seeded worlds contain two towns with three material-built houses each, usable stations, named locations, and harvestable supply crates.
- Supply crates refill after three real hours, preserve timers across saves/restarts, and wait for players/construction to leave the site.
- Added Iron/Starstone veins, ingots/Starsteel, furnaces, anvils, stonecutters, reinforced bricks, and stronger tools/weapons/armor.
- Advanced recipes require Crafting levels 3–8 and the appropriate nearby station. Tougher ores require higher-tier picks.
- Fixed hotbar selection highlighting after opening the inventory.
- Existing terrain is preserved; towns/ores require a newly generated world.

## 0.9.0 — 2026-10-28

- Added day/night, health, original nighttime creatures, close-range combat, armor protection, and camp rescue on defeat in Survival. Dedicated servers own these rules too.
- Added craftable torches, Timber/Slate swords, Woven/Slate armor, and a Slate helmet; appropriate equipment equips automatically.
- Increased the starting backpack to nine slots, with upgrades to eighteen and migration of older saves. Increased hand/tool/placement reach to 4/5/5 blocks.
- Replaced the long crafting list with an inventory grid, categorized recipe book, ingredient/result preview, and one craft action.
- Closing crafting immediately resumes play. Added explicit Save & Quit/Leave actions to the main/pause menus.
- Added tests for nighttime-only spawning, daylight cleanup, Creative safety, torch protection, attack walls/reach/cooldown, armor, rescue, costs, legacy bag migration, and forged health/damage rejection.

## 0.8.0 — 2026-10-27

- Replaced the scrolling startup form with an original, compact game title menu and separate Singleplayer, Multiplayer, Host, and server sign-in screens.
- Start & Join connects automatically; sign-in/account creation enters the world directly. Server mode is shown as an administrator-owned rule.
- Added local hosted-server address/copy/stop controls and clearer connection errors.
- Added a portable dedicated-server package for Linux, Windows, and macOS with administrator configuration and launchers.
- Added systemd/launchd templates and a Windows Service Control Manager wrapper/installer. These are supplied for administrator installation, not automatically installed.
- Persisted initial world/server rules before any player joins; added config and graceful shutdown coverage.

# Changelog

## 0.7.0 — 2026-10-27

- Open to a standardized Play & sign-in screen with original landscape wallpaper.
- Hide saved world, inventory and character information until explicit game entry.
- Choose Survival/Creative before local play or hosting; servers persist their game type.
- Add a self-contained Mac server folder with a double-clickable launcher and bundled runtime.
- Preserve existing single-player and Survival-host saves.

## 0.6.0 — 2026-10-27

- Add placeable/recoverable crafting tables for advanced recipes.
- Add server-owned accounts, shared Survival worlds, per-player saves and visible player avatars.
- Add Start server and Connect to server in the client menu.
- Add independent Node server entry point and configurable private-network/HTTPS hosting.
- Preserve single-player saves and legacy inventories.

## 0.5.0 — 2026-10-27

- Pack gathered resources left to right in collection order, with matching materials stacked.
- Start with four slots and craft backpack expansions to six, then eight.
- Preserve backpack order/capacity and migrate older saves without item loss.
- Make item icons larger and add original detailed icons for every material.
- Number keys and wheel now select backpack slots.

## 0.4.2 — 2026-10-27

- Render empty Survival inventory slots as blank spaces, without placeholder icons, zero counts or slot numbers.
- Give gathered wood a log icon with bark/end-grain detail and crafted boards a plank icon.
- Preserve already gathered resources.

## 0.4.1 — 2026-10-27

- Fix a second dropped block being left behind when it lands after you stop walking.
- Combine nearby pickup notifications into an accurate running material count.
- Verify conservation of overlapping drops, saved drops and items left when inventory is full.

## 0.4.0 — 2026-10-26

- Limit Survival gathering to hands/tool reach; moving away resets mining.
- Require a pick for stone and add a wood-only starter pick recipe.
- Add craftable Timber/Slate axes and a Timber shovel with material-specific speed bonuses.
- Automatically select the best suitable owned tool; preserve existing tool saves.

## 0.3.0 — 2026-10-26

- Craft boards, bricks, terracotta and a slate pick from gathered ingredients.
- Mined resources fall to the ground and require walking pickup.
- Character and Gathering, Mining, Woodcutting and Crafting skills gain XP and levels.
- Save and restore drops, equipment and progression, preserving older inventories.
- Update the standalone Apple Silicon Mac app.
