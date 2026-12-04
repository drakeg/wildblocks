Wildblocks 0.14.0 — Beds, saved multiplayer servers, and reliability

This backward-compatible minor release delivers gameplay and multiplayer improvements since 0.13.1.

- Craft Woven beds and interact with them to set a personal respawn point. Your checkpoint persists through server restarts. If the bed is missing or blocked, Survival falls back to a safe camp landing.
- Save multiplayer server addresses with labels, then Select, Join, Rename, Check availability, or Remove them. Only addresses and names are saved locally; no passwords or tokens are stored.
- Saved-server status distinguishes compatible online servers from unreachable or incompatible endpoints. The server administrator still controls Survival/Creative mode.
- Improved multiplayer sign-out and shutdown behavior to retain a retry path when final checkpoint saves fail instead of claiming success.
- Updated Electron and dependencies; packaging verifies official Node runtime checksums and retries temporary download failures.

Upgrading existing worlds

Your existing saved worlds, inventories, player positions and backups should remain available. Export important worlds and back up dedicated-server data before upgrading. No intentional save-format break or world reset is required. New gameplay features are available in existing worlds where craftable materials are accessible.

Testing and limitations

The full automated seven-job matrix builds client and server packages for macOS ARM64/x64, Windows x64, and Linux ARM64/x64, plus the portable server and Docker smoke. Real Linux graphical Electron acceptance covers local save/restart and multiplayer beds/respawn. On an Apple Silicon Mac, locally built macOS ARM64 client binaries passed those two graphical scenarios in isolated profiles. Published v0.14.0 downloads and native Windows/Linux/macOS Intel graphical play remain to be verified by users after publication; do not infer manual acceptance from green packaging CI. This release is not Apple-notarized or Windows Authenticode signed.

See RELEASES.md for per-platform downloads, SHA256 verification, startup and backup instructions.
