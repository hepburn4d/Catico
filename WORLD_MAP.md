# Catico World Atlas

## Coordinate system

The atlas is a fixed cylindrical 2D world, represented as an equirectangular map. v0.12.0 multiplies both world dimensions by ten; the map geometry is normalised, so continents and climate bands keep their relative shapes.

- World size: 163,840 × 81,920 world units (v0.12.0).
- Tile size: 64 × 64 world units.
- World-unit coordinates: X000000–X163839 (wraps east/west), Y000000–Y081919 (north to south). These are the exact coordinates displayed in-game.
- Sector size: 512 × 512 world units (8 × 8 tiles); 320 sectors east-west and 160 north-south.
- Sector coordinates: Q000-000 through Q319-159.
- Sector X wraps from Q319 back to Q000. Sector Y does not wrap.
- The current starting area is centred near world position X81920, Y40960, sector Q160-080.

## Seeded natural detail

The world save contains a persistent unique seed. It drives low-frequency regional colour and vegetation variation, plus deterministic placement of long grass, wildflowers, trees, bushes, rocks, reeds and winding footpaths. Decoration is derived from the seed and tile coordinates, so it remains identical when a sector is rebuilt. Regional tones and densities blend gradually across neighbouring areas. Grass animation, foreground occlusion and water highlights are time-based presentation effects and do not change the saved world layout.

## Reporting a change

Use the world-unit coordinate shown beside the minimap for precise locations, or the sector ID for a broader edit. Terrain tiles are 64 × 64 world units.

Examples:
- "At X4123, Y2048, clear the mountain tile and make it meadow."
- "In Q09-04, extend the forest towards the river."
- "In Q03-06, add a small lake."

The coordinate grid can be toggled in-game with F4. The current readout and minimap are always visible during play. Coordinates such as X0123, Y0224 are valid.

## Editing the geography

Permanent geography is authored in `world-map.js`. Its shapes use normalised coordinates from 0 to 1:
- `land`: continent/coastline polygons.
- `mountains`: mountain-range polygons placed over land.
- `deserts`: arid-region polygons.
- `forests`: forest-region polygons.
- `rivers`: polylines representing river courses.
- `features`: fixed-coordinate enemy, jar-fragment and rescued-cat encounters.

For a tile-level change, convert its tile coordinate to the tile centre:
- `worldX = (X + 0.5) * 64`
- `worldY = (Y + 0.5) * 64`
- `normalisedX = worldX / 16384`
- `normalisedY = worldY / 8192`

For v0.10.0 exploration testing, players can cross all terrain types. Enemies still treat water and mountains as obstacles and idle when local steering cannot find a clear step. This is temporary and will be revisited when traversal abilities and full pathfinding are designed.

The atlas is currently a first-pass authored geography, not a geographically accurate Earth map. Coastlines, river drainage, climate transitions, mountain elevation and region content will be refined as we explore and playtest.


## Regional generation

The authored atlas remains the broad geography and biome guide. A separate low-frequency seeded field varies regional ground tones and vegetation density smoothly across the map. This adds local character without hard biome boundaries. Natural assets and footpaths are generated deterministically from the world seed and tile coordinates; streamed sectors therefore rebuild with the same dressing. The current procedural assets are visual-only and do not yet create collision or traversal restrictions.
