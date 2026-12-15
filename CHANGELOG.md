## v0.33.0 — Ground texture performance optimisation\n\n- Replaced per-terrain-tile canvas allocation with a shared cache of 64×64 atlas cells (16 variants per distinct panel).\n- Tiles now reference shared cached textures; deterministic 4×4 block mapping and biome selection are preserved.\n- Removed per-tile grain canvases and the expensive atlas-load rebuild path; the existing flat terrain colour remains visible until the cache is ready.\n- Reduced the chunk-loading margin beyond the viewport from 0.55 to 0.25 sectors while retaining a buffer for large tree canopies.\n- No changes to world size, saves, terrain classification, collision or player controls.\n- Validation: JavaScript syntax and source-level cache/chunk checks passed; live frame-time, memory and device profiling remain outstanding.\n\n## v0.32.0 — Ground texture atlas integration\n\n- Integrated `assets/catico-ground-texture-atlas.png` as the primary ground surface artwork.\n- Mapped the eight panels to grass, meadow, forest, beach, desert, rocky terrain, tundra and snow; rocky shore/cliff/mountain share rocky ground and ice uses snow.\n- Added seeded 4×4 block sampling with deterministic rotations and mirroring, so nearby source cells stay coherent while blocks vary across the world.\n- Added subtle seeded per-tile grain and retained the procedural texture generator as a loading fallback.\n- Rebuilds already-streamed terrain textures when the atlas finishes loading; no save migration or world geometry changes.\n- Validation: JavaScript syntax and source-level atlas mapping/seeding checks passed; visual seam, biome fit and performance testing in a live browser remain outstanding.\n\n## v0.31.0 — Larger trees and hidden collision markers\n\n- Increased tree sprite rendering from 62 × 80 to 110 × 142 world units (before the existing per-tree size variation), making trees clearly larger than player characters.\n- Removed the grey arrow-shaped obstacle placeholder from tree trunks in normal gameplay; trunk collision remains solid.\n- Increased trunk collision dimensions to better match the enlarged visible trunk.\n- Preserved tree depth layering, bush rendering, deterministic world placement and all saves.\n- Validation: JavaScript syntax and source-level rendering/collision checks passed; live visual and movement testing remain outstanding.\n\n## v0.30.0 — Nature atlas sprite crop correction\n\n- Corrected the yellow-flowered bush source rectangle to exclude a detached neighbouring foliage fragment visible in-game.\n- Kept the atlas file, sprite scale, deterministic variants and all collision/depth behaviour unchanged.\n- Validation: JavaScript syntax and crop-source checks passed; visual confirmation in a live browser is still required.\n\n## v0.29.0 — Nature sprite atlas integration\n\n- Replaced procedural tree and bush shapes with the uploaded pixel-art nature atlas.\n- Added six tree variants and five bush variants, selected deterministically per world tile.\n- Kept rocks and reeds procedural, preserving the existing world decoration mix.\n- Preserved solid trunk collision and depth-aware walk-behind rendering; increased the collision width slightly to match the new visible trunk.\n- Atlas loads as one cached image with a procedural fallback while loading.\n- Validation: JavaScript syntax and source-level atlas/collision checks passed; live browser appearance, sprite alignment, multiplayer and controller testing remain outstanding.\n\n## v0.28.0 — Solid tree trunks

- Added collision obstacles matching the visible trunk of each generated tree.
- Cats can no longer walk vertically through tree trunks and must move around them; the canopy remains non-solid.
- Preserved depth-aware foliage rendering, bush traversal, world generation and existing saves.
- Validation: JavaScript syntax and source-level collision integration checks passed; live browser, multiplayer and controller movement testing remain outstanding.

# Catico — Changelog

## v0.27.0 — First sound effects and nature ambience

- Added crisp synthesised clicks for interface buttons and menu navigation.
- Added a short rising tone when a player jumps.
- Added optional looping breeze/leaf-rustle ambience and occasional synthetic birdsong while adventuring.
- Added a SOUND: ON/OFF control in the top bar; preference is remembered locally.
- Generated all sounds with the browser Web Audio API; no external audio files, services or dependencies added.
- Validation: JavaScript syntax and source-level integration checks passed; live browser playback, device audio and mix-level testing remain outstanding.

## v0.26.0 — Walk-behind trees and bushes

- Added depth-aware vegetation rendering using the ground-level base of each tree or bush as its visual anchor.
- Cats walking behind trees and bushes are naturally occluded by the foliage; cats walking below the base remain visible in front.
- Kept vegetation traversable so the visual layering does not introduce invisible walls.
- Preserved world generation, player movement, enemy behaviour and existing saves.
- Validation: JavaScript syntax and source-level rendering checks passed; live browser, multiplayer and controller appearance testing remain outstanding.

## v0.25.0 — Pixel-noise ground textures

- Removed generated winding footpaths from the landscape.
- Replaced the limited grass/meadow overlay textures with deterministic pixel-noise surfaces for grass, meadow, forest, beach, desert, rocky shore, cliff, mountain, tundra, ice and snow.
- Added clustered colour patches and fine pixel flecks to give each material a distinct tactile appearance.
- Generate compact 32 × 32 textures per loaded terrain tile, using world-coordinate seeds so revisiting sectors recreates the same surface.
- Preserved the authored atlas, coastline geometry, world scale, save identity, zones, landmarks and encounter locations.
- Validation: JavaScript syntax and source-level checks passed; live browser, controller and Pages tests remain outstanding.

## v0.24.0 — Fractured coastlines and beaches

- Refined authored island silhouettes into angular, fault-cut coastlines with irregular facets instead of rounded outlines.
- Added a seeded shoreline mix targeting approximately 50% sandy beach, with remaining coast divided between cliff and exposed-rock treatments.
- Added distinct beach, cliff and rocky-shore terrain colours while keeping all shoreline terrain traversable under the existing rules.
- Preserved atlas dimensions, island placements, Pawhaven zones, landmarks, encounters and the existing save identity.
- Validation: JavaScript syntax and authored-coordinate checks passed; live browser, controller and Pages tests remain outstanding.

## v0.23.0 — Pawhaven and archipelago geography

- Re-authored Pawhaven Isle's coastline around the existing X81920/Y40960 starting point without changing the 163,840 × 81,920 atlas dimensions or sector grid.
- Added named Pawhaven zones: Whiskerwick Village, Mushroomwood, Northwatch Hills, Sunwhisker Meadows, Lighthouse Headland and Pawprint Coast.
- Added island-group metadata for the archipelago, small offshore Gullrock Islet and separate polar island chains.
- Added landmark data for Whiskerwick, Hollowroot Burrow, Northwatch Lookout, the Old Lighthouse and Shipwreck Cove.
- Added a small Mushroomwood forest patch and a compact Northwatch rocky ridge.
- Added party location notifications on entering named zones and village/lighthouse markers to the full-world minimap.
- Advanced the world save identity to catico-atlas-v4 while retaining compatibility with previous fixed-atlas saves. Invalid saved positions in water or impassable terrain safely return to Pawhaven without losing profile unlocks.
- This is a geography and authored-location foundation. Sailing, ship systems, village growth, dungeon gameplay and airship travel are not implemented.
- Validation: JavaScript and atlas-data syntax, start location, landmark coordinates and authored feature placement checks passed. Live browser, controller and Pages tests remain outstanding.

## v0.22.1 — Restore game loop after HUD update

- Fixed a missing `active` player-list declaration in the canvas draw function. The resulting `ReferenceError` stopped the animation loop after rendering the corner HUD, making the world appear frozen and preventing controller-driven movement.
- Restored the shared active-player list for player drop-in animations and the empty-party overlay.
- Bumped the build and cache versions to v0.22.1.
- Validation: JavaScript syntax and targeted source checks passed; live browser and physical controller testing remain outstanding.


## v0.22.0 — Player corner HUD and pause pull-back

- Kept each player's health bar and combat-mode icon above their character, with clearer spacing above the sprite.
- Restored individual player corner stat cards with player colour, name, hearts and current combat mode.
- Pause/Menu now animates the player's cat towards their own screen corner before opening their personal menu.
- Other players remain active and controllable while one player is pulled into their menu.
- Applied the transition to controller Start/Pause, keyboard menu shortcuts and touchscreen Menu.
- Validation: JavaScript syntax and source-level checks; live browser/controller animation testing remains outstanding.


## v0.21.0 — Save menu, exploration toggles and automatic combat modes

- Replaced the wordy title screen with Continue (only when a character save exists), New Game and Exit Game.
- Continue resumes the last saved character; New Game clears local world and player-profile saves for fresh testing.
- Mapped controller right bumper to god-mode toggle and right trigger to a 5× speed toggle; keyboard G and hold-B remain available.
- Changed enemy awareness to 256 units and chase disengagement to 512 units, with wandering outside aggro range.
- Made B/Y/X select persistent automatic focused, area and class-special combat modes; pressing the selected mode again returns to default class auto-attacks.
- Removed overhead player names, colour-matched player health bars and added a mode marker beneath each bar.
- Moved progression and exploration status to the bottom centre, leaving the minimap alone at the top centre; removed the on-screen keyboard guide.
- Validation: source-level review only; browser, controller and save migration testing still required.


## v0.20.0 — Enemies and four-button combat

- Restored enemy presence across the expanded world with one or two deterministic wild encounters in newly explored land sectors. Wild enemy defeats persist using stable encounter IDs.
- Added A jump, B focused single-target attack, Y low-damage multi-target Mob Burst and X class-specific special power.
- Added jump/landing, target-lock slash, expanding area pulse, Ranger volley, Mage nova and Sword & Shield quake prototype visuals.
- Moved controller god-mode toggle from Y to Select/Back (Gamepad button 8); keyboard G and HUD toggle remain available.
- Added keyboard bindings for all four player layouts.
- Validation: source-level mapping and persistence checks; live browser and physical controller testing still required.


## v0.19.0 – Four-player co-op and lighter world rendering

- Increased the local party limit to four and added a bottom-right player/menu/join-hint area.
- Added a fourth keyboard layout using the numeric keypad and the 4 key to join.
- Moved the full-world minimap to the top centre and placed HUD controls beneath it.
- Removed minimap fog rendering and stopped recording explored chunks in saves.
- Reduced the chunk preloading margin and culled off-screen terrain tiles and decorative assets before drawing.
- Made tree trunks and canopies substantially taller.
- Updated build and cache versions and project documentation.
- Validation: JavaScript syntax and source-level checks to be run; visual browser, performance and four-controller testing remain required.

## v0.18.0 – Cyan selection language and pixel-console polish

- Kept god mode as a clearly labelled, clickable ON/OFF HUD toggle, with keyboard G and controller Y support.
- Changed selected cat/class menu borders to the cyan/teal interaction accent so selection does not compete with warm gold UI trim.
- Strengthened the stepped pixel-console focus treatment and kept the deep-teal, cream, leaf, gold and coral palette consistent.
- Bumped the game build and stylesheet/script cache-busters.
- Validation: source-level checks to be run; visual browser and physical controller testing remain required.

# Catico — Changelog

## v0.17.0 – Pixel-console UI and accessible god-mode toggle

- Added an on-screen GOD MODE button in the top bar; it clearly shows ON/OFF and toggles terrain collision.
- Added controller Y (standard Gamepad button 3) as an edge-triggered god-mode toggle, alongside keyboard G.
- Retained the safe relocation behaviour when god mode is disabled while a player is inside blocked terrain.
- Refreshed the interface with a consistent deep-teal/forest palette, warm cream text, restrained gold/leaf/coral accents, square pixel-style panels and a cyan focus outline distinct from gold borders.
- Updated cache-busters and project documentation.
- Validation: JavaScript syntax and source-level checks pending; physical controller and visual browser testing still required.


## v0.16.0 – First pixel-art player character

- Added an original SVG pixel-art cat soldier sprite with front, back and side-facing views.
- Replaced the pink player placeholder block with the sprite; side view mirrors for left-facing movement.
- Kept a simple placeholder fallback if the sprite fails to load.
- Updated build/cache versions and project documentation; recorded the original project artwork in the asset register.
- Validation: JavaScript syntax and source-level checks passed. Browser rendering, visual scale and movement readability still need hands-on review.


## v0.15.0 – Performance-friendly ground and map-testing controls

- Removed animated individual grass blades and foreground grass redraws; grassland now uses reusable pre-rendered static textures with seeded variation.
- Shortened each personal menu idle fade from 20 seconds to 10 seconds.
- Replaced the central late-join panel with subtle prompts in each unused player corner, showing controller and keyboard join options.
- Restored player collision with ocean, river and mountain terrain. Press G to toggle god mode and ignore terrain collision; disabling it safely relocates any cat left inside blocked terrain.
- Hold B for 5× movement speed to scan the atlas quickly.
- Reserved G for god mode, so keyboard layout 3 now uses T/F/V/H instead of T/F/G/H.
- Updated README, project status, game design, world-map notes and asset cache-busters.
- Validation: JavaScript syntax and source-level feature checks passed. Visual rendering, performance and hands-on movement testing still need verification.


## v0.14.0 – Explicit main menu and deliberate start

- Replaced the implicit press-to-join opening flow with a navigable title menu: Start Adventure, Settings & Controls, and Exit Game.
- The first controller button press now claims the controller for title-screen navigation only; D-pad/left stick and primary-button confirmation are required to select an option.
- Added keyboard navigation on the title screen using Up/Down or W/S and Enter/Space.
- Starting the adventure opens the existing personal cat/class menu; the player must still choose Drop into the world.
- Added fullscreen and controller diagnostics shortcuts to Settings & Controls.
- Updated README, game design, project status and asset cache-busters.
- Validation: JavaScript syntax passed. Main-menu state transitions and controller interaction still require hands-on testing.


## v0.13.0 – Living regions and local co-op focus

- Increased long-grass density and height, with selected grass tufts redrawn in front of nearby cats to create a wading-through-fields effect.
- Added deterministic trees, bushes, rocks, river reeds and organic winding footpaths.
- Added low-frequency seeded regional palette and vegetation-density variation with smooth transitions across neighbouring areas.
- Added a 20-second idle fade for each independent player menu; that player's next controller/keyboard input wakes it without triggering the underlying action.
- Kept the persistent world seed and existing local saves; bumped the world save schema version while retaining the same atlas identity.
- Made desktop/TV local play the active development focus; mobile and online play are deferred.
- Validation: JavaScript syntax check passed. Browser rendering, input wake-up behaviour and frame-rate impact still need hands-on testing.


## v0.12.0 – Seeded living terrain

- Added a persistent per-world 32-bit seed to the world save; older atlas saves receive a seed on first load.
- Generated repeatable grass tufts and occasional wildflowers from the seed and tile coordinates, so decoration remains identical when sectors unload and rebuild.
- Added a subtle travelling breeze to sway field details and animated highlights across ocean and river tiles.
- Kept decoration visual-only and generated with the existing Canvas renderer; no external assets or runtime dependencies were added.
- Updated the README, project status, game design and cache-busted asset versions.
- Validation: JavaScript syntax and deterministic-seed source checks passed. Real browser appearance and frame-rate testing remain outstanding.


## v0.11.0 – Giant atlas and controller-friendly menus

- Expanded the cylindrical atlas from 16,384 × 8,192 to 163,840 × 81,920 world units: ten times each dimension and 100 times the area.
- Scaled authored encounter coordinates and moved the starting meadow to X81920, Y40960; retained normalised continent, biome and climate geography.
- Added a Player 1-only Exit Game menu option that attempts `window.close()` and explains the browser restriction when a tab cannot close itself.
- Added left analogue-stick menu navigation alongside D-pad navigation for gamepads.
- Made the currently focused menu action much more visually prominent.
- Kept the minimap as a coarse whole-world overview and cached its fog layer for performance.
- Migrated v0.10.0 atlas saves and player positions into the new world, retained progression, reset explored-sector fog and backed up the previous atlas save locally.
- Recorded successful family testing of three simultaneous PC controllers. Browser close behaviour, stick navigation on physical devices and Steam Deck remain to be tested.
- Validation: JavaScript and map-data syntax checks and authored-feature bounds checks passed.

## v0.10.0 – Expanded atlas and open-terrain testing

- Doubled the fixed cylindrical atlas width and height to 16,384 × 8,192 world units (four times the area), with 32 × 16 streamed sectors.
- Scaled authored encounter coordinates and moved the starting meadow to X8192, Y4096 while retaining the same normalised geography.
- Temporarily allow players to cross oceans, rivers and mountains for easier exploration and bug testing; terrain visuals and enemy collision remain intact.
- Added lightweight enemy steering around obstacles. Enemies with no viable nearby movement step enter a timed idle state, shown by a small sleep marker, before retrying.
- Migrated v0.9.0 world saves and player positions to the larger atlas, retained progression, reset explored-sector fog for the expanded grid, and backed up the old atlas save locally.
- Validation: source-level JavaScript syntax and migration checks passed; real browser, device and controller testing remain outstanding.

## v0.9.0 – Fixed atlas world and map interface

- Replaced endless seeded chunk terrain with a fixed 8,192 × 4,096 cylindrical world represented by an authored equirectangular atlas.
- Added east/west wrap-around movement and camera framing, with north/south polar boundaries.
- Added authored continent, mountain, desert, forest and river geography plus latitude-based ice, tundra, temperate and warm climate bands.
- Made oceans, rivers and mountain ranges block movement, with mountain terrain drawn distinctly from water; safe spawning now respects the new terrain barriers.
- Split the world into 16 × 8 sectors of 8 × 8 terrain tiles; sectors are loaded around the camera and unloaded when distant, then reconstructed from the fixed atlas data.
- Replaced random chunk encounters with fixed-coordinate fragments, rescued cats and enemy encounters.
- Added a lower-right whole-world minimap with explored-sector fog, start marker, party markers, live world-unit coordinates and sector IDs.
- Added F4 sector grid/label overlay for precise collaborative world editing.
- Preserved existing player profiles and unlocks; legacy endless-world positions reset to the atlas start. The new world uses a distinct save identity.
- Validation: JavaScript and atlas-data syntax parsing passed. Source-level coordinate checks confirmed both polar land caps, the starting meadow and all 15 authored encounters on walkable terrain. Real browser/device/controller testing remains outstanding.

## v0.8.0 – Safe spawning and HUD polish

- Added collision-aware spawn selection near the active party, checking nearby terrain, enemies and other players before placing a joining/returning cat.
- Reused a solo player's saved position only when it is clear, and snapped the camera to the first player's spawn to prevent a long pan from the old camera origin.
- Matched the drop-in animation endpoint to the cat's actual world position.
- Removed the directional triangle from the placeholder cat.
- Hid the upper-left Catico wordmark, moved FPS/save/diagnostics/fullscreen controls to the bottom-right and centred the build number at the bottom above screen shading.
- Updated README, project status and game design documentation.
- Validation: JavaScript syntax and static checks passed; real browser, terrain collision and multiplayer spawn testing remain outstanding.

## v0.7.0 – Ranged attacks and flexible three-player joining

- Added visible Ranger arrows and Mage orbs that travel towards enemies and apply damage on impact, with a brief hit effect.
- Kept Sword & Shield as a direct close-range attack.
- Changed player corner allocation to join order, independent of whether a player joins by controller, keyboard or touch. Existing players keep their corner when others join.
- Added three keyboard layouts (WASD, IJKL and TFGH), allocated to the next available keyboard player. Press 2 or 3 to join the next free keyboard layout during play.
- Moved the late-join hint away from player corner menus, added a clickable keyboard-join action, and updated the controls/documentation.
- Validation: JavaScript syntax and static feature checks passed; real browser, three-player keyboard/controller, projectile feel and GitHub Pages testing remain outstanding.

## v0.6.2 – Smooth co-op tether

- Replaced the abrupt tether slowdown with a smoothstep curve, beginning at 420 world units and reaching a full stop at 620.
- Only movement away from the party is eased; movement back towards teammates remains unrestricted.

## v0.6.1 – Player 2 join guidance

- Added an on-screen prompt in the opposite corner after Player 1 joins, so a second player can see how to join without returning to the welcome screen.
- Listed both late-join methods: press any button on a second controller, or press 2 on the keyboard.
- Included keyboard Player 2's IJKL movement and U ability reminder; the prompt disappears once Player 2 joins.

## v0.6.0 – Rescue and discovery progression

- Added deterministic jar-fragment and stranded-cat pickups to procedural chunks, collected by proximity.
- Persisted collected fragments, rescued cats and fragment totals in the local world save.
- Added Tuxedo, Calico, Black Cat and Siamese as cat unlocks from rescues; each active local player's personal roster is saved.
- Added Ranger at three fragments and Mage at six, with class-specific auto-attack and Paw Power tuning.
- Added possessed rabbit, fox and boar enemies with different speed, health, size and placeholder silhouettes.
- Added the first Pack Bond co-op bonus, rewarding nearby allies with up to 10% more damage and 10% faster attacks/ability recovery without penalising separation.
- Expanded player menus to select unlocked cats and classes; cat selection changes placeholder appearance.


## v0.5.0 – Persistent saves and touchscreen controls

- Added a versioned local world save with a stable seed/ID, discovered chunk tracking and persistent defeated enemies.
- Added separate local player profiles storing position, hearts, selected starter and difficulty by player slot.
- Added periodic autosave and save-on-page-hide, plus a visible save indicator.
- Added touchscreen join, virtual joystick, Paw Power and independent touch-player menu controls.
- Added a portrait orientation hint recommending landscape play.


## v0.4.0 – Independent player corner menus

- Replaced the shared centre-screen menu and global Pause button with independent per-player menus anchored around the screen edges.
- Controller join opens that controller's menu; its own Gamepad menu/Start button toggles only that player, and its primary button navigates and confirms.
- Keyboard Player 1 uses Escape and keyboard Player 2 uses Backspace to open only their own menu.
- Added independent menu navigation, character selection and drop-in action for each player.
- Cats visibly drop into the world from their menu corner; personal hearts HUDs stay anchored to each player's corner.
- Updated controls and project documentation.


All notable project changes are recorded here.

## v0.3.0 – Character menu, keyboard co-op and idle world

- Added a visible Catico v0.3.0 build label and versioned asset URLs for easier build identification.
- Added a starter Ginger Tabby / Sword & Shield character menu; Play drops the character into the world.
- Added independent player pick-up and return: Player 1 uses Escape or Pause, and keyboard Player 2 uses Backspace. Other players remain in the world.
- Added keyboard Player 2 for testing: press 2 to join, move with IJKL and use the ability with U. Player 1 uses WASD/arrows and Space.
- Fixed keyboard input handling and moved diagnostics to F3 so D remains a movement key.
- Enemies now wander slowly when no active player is close enough to pursue.
- Updated README, project status and game design to reflect the new controls and behaviour.


## 2026-12-15 – Endless procedural world

- Replaced the fixed rectangular test arena with a chunk-generated landscape that expands as the camera moves.
- Generate simple obstacles and enemy spawn points deterministically from the session world seed and chunk coordinates, so revisiting generated areas preserves their current-session state.
- Removed outer world movement and camera bounds so players can keep exploring beyond the screen in every direction.
- Kept the opening area around the initial spawn clear to give the party a safe start.
- Updated the README, project status and game design to describe the new world-generation foundation and its current-session-only limitation.


## 2026-12-15 – Catico becomes the main game

- Named the game **Catico**.
- Moved the playable game from the separate `prototype/` folder to the repository root so the main GitHub Pages URL opens the game directly.
- Removed the separate prototype area and replaced the Coming Soon landing page with the game join screen.
- Added root-level `style.css` and `game.js`; updated the README, game design and project status to reflect the new main-game structure.

## 2026-12-15 – First mechanics sandbox (initial implementation)

- Initially added the mechanics sandbox separately before promoting it to the main game.
- Added placeholder player blocks, obstacle collision, red chasing enemies, automatic close-range attacks and a cooldown ability.
- Added keyboard and Gamepad API controls, press-to-join controller assignment for up to three players, and a controller diagnostics panel.
- Added solo-follow and early co-op camera framing, zoom and separation tether behaviour.
- Used browser Canvas with no external runtime dependency for this quick experiment; Phaser remains under consideration for the full game.
- Added a link to the sandbox from the landing page and documented controls and known limitations.

## 2026-12-15 – Steam Deck and controller test targets

- Added Steam Deck browser testing as an explicit target alongside desktop Steam Big Picture.
- Added tests for the Deck's built-in controls and a USB-connected Xbox controller as a separate local player.
- Added a requirement to validate actual browser-exposed Gamepad API mappings, Steam Input behaviour, controller assignment and measured frame rate on the target hardware.

## 2026-12-15 – Performance and display preferences

- Set 60 FPS as the target for the desktop browser/Steam Big Picture experience, with performance measured during testing.
- Required full-viewport responsive presentation without stretching the world or sprites, preserving crisp pixel-art rendering where practical.
- Added planned Performance/Quality graphics presets, optional-effects controls and reduced-motion preferences.

## 2026-12-15 – Placeholder-first prototype direction

- Agreed to use simple coloured blocks and shapes for the first playable mechanics prototype rather than investing in finished character or environment art.
- Defined pink player blocks with direction markers, green/neutral obstacle blocks, red enemies, flat grass ground and simple debug/attack visuals.
- Kept placeholder rendering separate from simulation so polished sprites can replace blocks without rewriting gameplay.
- Prioritised movement, collision, camera response, controller input and the basic auto-attack loop before art production.

## 2026-12-15 – Cat adventure design refinement

- Refined the visual direction to a slightly angled three-quarter top-down pixel-art perspective so cat faces and expressions remain visible.
- Prioritised desktop browser play launched through Steam Big Picture as a non-Steam shortcut, with one to three local controllers; mobile touch and remote play are deferred until local co-op is stable.
- Added controller-first player joining, independent gamepad assignment, controller-only menus and a controller diagnostics screen to the first development target.
- Added expressive cat animation direction and the fully dilated-eye 'Murder Mode' visual concept; its gameplay role remains open.

- Reframed player races as cat types, starting with a ginger tabby and unlocking further cats through rescues.
- Set Sword and Shield as the starting class and established a target of approximately 20 unlockable RPG classes.
- Added the ancient jar story, corrupted animal premise, jar-fragment campaign and New Game+ opening gag.
- Defined automatic enemy attacks and two primary buttons for attack modes and abilities.
- Agreed solo following camera and co-op centroid camera with zoom limit and maximum player separation.
- Added proximity-based party-strength bonuses as a co-op incentive.
- Captured playful boss mechanics (laser pointer and catnip) and randomly generated, discoverable cat personalities.
- Added the character selection/drop-in menu concept, including cats being picked up into the menu while the world continues.
- Updated first playable slice and implementation priorities.

- Added independently accessible player menus that do not pause the shared world; camera tracks active players only.
- Added host-owned shared worlds with persistent individual player progression across worlds.
- Added player loadout changes for personally unlocked classes and found weapons.
- Added nine-heart lives and per-player Easy timeout / Hard permadeath with named grave concepts.

## 2026-12-14 – Coming Soon landing page

- Added a responsive static landing page at `index.html`.
- Created an original lightweight pixel-art countryside scene using inline SVG and CSS; no external assets or runtime dependencies are required.
- Added mobile-friendly layout, project introduction and Coming Soon status.
- Updated README and project status to describe the landing page and distinguish it from the future playable game.

## 2026-12-14 – Initial concept and design foundation

- Captured the family vision for a browser-based top-down pixel-art fantasy adventure.
- Defined exploration, missions, helping/rescuing people and boss encounters as core activities.
- Defined a simple movement + two-action control direction.
- Set solo play and up to three players as requirements.
- Established local multiplayer first and future online-readiness principles without implementing networking.
- Defined the first playable slice and early device-testing goals.
- Recorded provisional Phaser 3 technical direction and free/open-source asset principles.
