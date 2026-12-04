# Wildblocks — connected-world and group-content roadmap

**Status:** Approved direction, phased development; not a claim of shipped cities, dungeons, or raids. Keep Wildblocks an original voxel sandbox, not a clone of any MMO. Every phase must provide playable value while respecting existing worlds, saves and self-hosted servers.

## Existing foundation and constraints

- Current `World` is a deterministic **64 × 64 × 40** voxel map with **two** procedurally generated small towns (each currently has three furnished houses, crafting supplies and a smithy). This is not yet a continuous MMO-scale world.
- One dedicated server currently holds one authoritative World and up to 64 saved user accounts. The player session, coordinates, inventory, creatures and bed respawn all assume a single world. Simply increasing `SIZE` or faking a city label will not deliver scalable zones or isolated raids.
- Generated towns are seed-derived, but edits, containers, crops, doors and supply timers are persisted. Existing world snapshots must never be silently regenerated, enlarged, or reset. Town footprints must not overwrite player builds.
- Initial delivery remains self-hosted, local-testable, low-cost and original-artwork; no paid external world services or mandatory accounts.

## Milestones and stories

| Order | Story | Playable deliverable | Gate |
| --- | --- | --- | --- |
| 1 | **WB-010 — Named zones and discovery** | Identify the existing town center, outskirts, and wilderness regions on the HUD in Solo/Creative/Multiplayer; stable deterministic IDs that do not change old saves | Boundary and save-reload tests, no invented travel or city content, native GUI |
| 2 | **WB-011 — Connected region travel** | Two distinct persistent overworld regions with marked exits/travel points; reliable return to the same region and position | Server-authorized transitions, isolation of per-region edits/drops/players, no item duplication, rollback/failure/restart tests |
| 3 | **WB-012 — Towns to cities** | Expand settlement variety: small villages, guarded trade towns and one larger city with recognizable streets, districts, public crafting, safe arrival and landmarks | Deterministic placement in **new** regions only; clear legacy-world migration rules; distinct names and original architecture; prevent overlapping builds |
| 4 | **WB-013 — Dungeon vertical slice** | One explorable dungeon entrance, one small unique instance/layout, two combat encounters, one boss and meaningful loot, with a return route | Server controls entry, loot, deaths and reset; solo capable, temporary parties allowed; no loss of worlds/inventory on disconnect |
| 5 | **WB-014 — Parties and raid encounters** | Party invites/roles, group zone entry, shared objectives, raid-scale boss mechanics, cooldowns and reconnect recovery | Authority and concurrency tests for party membership, loot fairness, instance caps, lockouts, simultaneous defeats and hostile input |
| 6 | **WB-015 — World map, progression and polish** | Discoverable region map, travel directory, recommended challenge tiers, settlements/zone markers, dungeon/raid journal | Readable UI, navigation and accessibility testing, performance and cross-platform client acceptance |

## MMO-like without an MMO-service dependency

**World model:** use stable identifiers (`worldId`, `regionId`, `instanceId`) rather than conflating map coordinates with world identity. Regions eventually get independent deterministic seeds, durable snapshots, revision numbers, and bounded active-state memory. The legacy single world becomes an explicit first region with its **existing data untouched**; choose the migration path only after tests protect prior versions. Region travel must be a validated server action, not client-selected coordinates or unrestricted teleportation. Support one server and a few regions before addressing scale-out.

**Towns/cities:** progression should be visible in architecture and activities, not just labels: roads, houses, workshops, taverns, markets, stables, gathering spots, guards or original NPCs, and quest/notice areas. Each settlement needs repeatable navigation and a recognizable landmark. Preserve build freedom, but distinguish protected public fixtures from player-build areas by documented rules.

**Zones:** coherent terrain/biome themes, relative challenge tiers and landmarks. An early safe region should lead toward more hazardous wilderness. New seeds create region variation; older saves retain their existing blocks and town supply locations. No automatic migration of user builds into a new city.

**Dungeons and raids:** first dungeon is small enough to finish solo or with friends; a raid is a later group objective with multiple encounter phases and server-controlled rewards. Design original enemies, bosses, mechanics and locations. Restart/reconnect and inventory conservation are release gates; do not put player items at risk to make a dungeon more dramatic.

**Commercial feasibility:** education/community and private game-hosting are possible audiences, not validated customers. Keep modifiable open-source server hosting and low infrastructure cost; test demand before paid operations or MMO backends.

## Iteration and acceptance

Keep Sprint 4 WB-005 dependency-policy CI/review active and finish it first. The first *gameplay* increment (WB-010 zone labeling) is deliberately bounded and may proceed as a new sprint after its dependency guardrail is merged. Each following story must have a separate PR, automated unit/integration coverage, native graphical acceptance where affected, seven-job CI, and postmerge `main` verification. Actual multiplayer instancing and cities are **future deliverables**, not retroactively implied by the zone-label UI.

### WB-011 phase 1 implementation status — durable region files (December 4, 2026)

The isolated `RegionStore` stores each region's voxel edits and seed independently in a namespaced directory, with strict ID validation, snapshot validation and atomic writes. It is intentionally **not wired to the live server yet**: current gameplay remains in its existing single primary world; migration or travel cannot inadvertently modify player data. The following phase must implement region-specific server authority and verified travel in one contiguous player workflow before this story may be considered playable.
