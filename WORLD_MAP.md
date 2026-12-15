# Catico World Atlas

## Coordinate system

The atlas is a fixed cylindrical 2D world, represented as an equirectangular map.

- World size: 8,192 × 4,096 world units.
- Tile size: 64 × 64 world units.
- World-unit coordinates: X0000–X8191 (wraps east/west), Y0000–Y4095 (north to south). These are the exact coordinates displayed in-game.
- Sector size: 512 × 512 world units (8 × 8 tiles).
- Sector coordinates: Q00-00 through Q15-07.
- Sector X wraps from Q15 back to Q00. Sector Y does not wrap.
- The current starting area is centred near world position X4096, Y2048, sector Q08-04.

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
- `normalisedX = worldX / 8192`
- `normalisedY = worldY / 4096`

The atlas is currently a first-pass authored geography, not a geographically accurate Earth map. Coastlines, river drainage, climate transitions, mountain elevation and region content will be refined as we explore and playtest.
