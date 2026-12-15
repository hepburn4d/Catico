# Catico — Project Status

_Last updated: 2026-12-15_

## Current phase: First playable game foundation

Build **v0.33.0** adds locally synthesised menu/jump sound effects and a toggleable nature ambience (soft breeze and occasional birdsong). Sound is generated through the browser Web Audio API with no external audio assets or dependencies. Live listening tests remain outstanding.

Build **v0.33.0** is the current development target. This build retains the fault-cut archipelago and uses the uploaded eight-panel ground texture atlas across the major terrain types. Build v0.33.0 addresses a performance regression by caching only 64×64 source variants (shared by many terrain tiles) instead of allocating a separate canvas for every tile. Distant chunk retention was tightened slightly while keeping a screen-edge margin for large trees. Browser profiling and device testing remain outstanding. Generated footpaths have been removed; island placements, atlas dimensions, named zones and story locations remain unchanged. It also adds depth-aware tree and bush rendering: cats are hidden by vegetation when standing behind its base and remain in front when walking below it. Tree trunks now block movement, while the surrounding canopy remains non-solid and can be walked around; bushes remain traversable. Continue loads the last saved character when available; New Game clears local world and profile progress for repeatable testing. Player health/mode indicators sit above each character, individual player corner stat cards are restored, and Pause animates the cat into its own corner menu while other players continue. v0.22.1 fixes a missing active-player variable in the render function that had halted the game loop.

The game is now the root GitHub Pages experience. The former `prototype/` folder has been removed; the playable build lives in the repository root (`index.html`, `style.css`, `game.js`). This is an early playable foundation using browser Canvas, with the first original pixel-art player character now replacing the pink placeholder block. The former endless, chunk-generated landscape has now been replaced by a fixed, authored cylindrical atlas. Build v0.20.0 restored enemy density through deterministic wild encounters in newly explored land sectors and added four controller actions: A jump, B focused single-target strike, Y lower-damage area burst and X class-specific special power. Controller Select/Back toggled god mode in that build; v0.21.0 moves it to right bumper. Build v0.19.0 expands local co-op to four players, adds a bottom-right fourth player area, moves the full-world minimap to the top centre, removes map fog, increases tree height and reduces off-screen chunk work. Build v0.18.0 kept god mode available as a clickable ON/OFF HUD toggle, keyboard G and controller Y in v0.18.0, and sharpens the pixel-console UI: selected menu items now use the cyan/teal accent rather than another gold outline, while warm gold is reserved for action and decorative trim. Build v0.17.0 introduced the toggle and initial palette. Build v0.16.0 adds the first pixel-art cat soldier sprite with front, back and side-facing views, replacing the player block. Build v0.15.0 replaces animated grass blades with static textured ground, shortens personal-menu fading to 10 seconds, adds discreet join prompts in unused player corners, restores water/mountain collision with a G-key god-mode override, and adds B-key 5× map-scanning speed. Build v0.14.0 added a navigable main menu with explicit Start Adventure, Settings & Controls and Exit choices; controller input now navigates the title screen rather than silently joining and dismissing it. Build v0.13.0 added seeded trees/bushes/rocks/reeds and winding paths with softly blended regional palettes and vegetation density. Build v0.12.0 added repeatable seed-based field details and moving water highlights. Build v0.11.0 expanded the atlas by another factor of ten in each dimension, added Player 1's exit option, clearer menu focus and analogue-stick navigation. The family has confirmed that three controllers work together on a PC. Build v0.8.0 added collision-aware party spawning and a cleaner HUD. Build v0.7.0 added visible Ranger/Mage projectiles and join-order player corners with three non-overlapping keyboard layouts. Build v0.6.2 replaced the abrupt co-op tether with a smooth slowdown curve. Build v0.6.1 added late-join guidance. Build v0.6.0 added the first exploration/reward loop: jar fragments, rescued cats, personal cat/class unlocks and distinct corrupted animals.

## Agreed direction

- Browser-based three-quarter top-down cat adventure, with the final visual target being colourful pixel art.
- **Prototype art is being replaced incrementally:** the first cat soldier sprite is now in place with front/back/side directions; trees/obstacles and enemies still use simple prototype artwork; ground uses a static grass texture; items use distinct simple shapes.
- Keep rendering separate from simulation so additional cat classes, breeds, enemies and environment art can be added without rewriting gameplay.
- Target 60 FPS on desktop/TV local play; measure on actual hardware. Use the full available viewport while preserving world/sprite proportions and crisp pixel rendering.
- Provide player-selectable graphics preferences, including Performance/Quality presets and controls for optional effects and reduced motion.
- Use a consistent pixel-console UI palette with square-edged panels and a distinct cyan focus state; reserve gold for selected/important content rather than controller focus.
- Current focus is local-only desktop/TV play through a browser or Steam Big Picture/SteamOS, with up to four local players using controllers. Mobile and online play are deferred and should not shape near-term implementation.
- Solo play and a target of up to four local players.
- Camera: smooth solo player-follow; co-op centroid framing, controlled zoom-out, a maximum separation tether and proximity bonus.
- All player characters are cats. Start with a ginger tabby; unlock other cat types by rescuing cats.
- Start with Sword and Shield; unlock classes through exploration. Target around 20 classes.
- Movement plus two primary buttons; characters automatically attack eligible enemies.
- Bosses may use playful cat-themed mechanics such as laser-pointer distraction and catnip effects.
- Characters receive generated personalities with quirks discovered through play.
- Each player can independently open a compact menu; their cat is picked up while other players continue. Camera tracks active players only.
- Each player has nine hearts/lives and chooses their own difficulty. Easy: ten-second timeout. Hard: permanent character death and a named grave.
- The first player establishes the shared world; guests advance it while earning eligible personal unlock progress.
- Existing touchscreen scaffolding is retained but mobile play is deferred. Online joining/WebRTC is out of scope for the current project phase.
- Main story: a cat breaks an ancient jar, releasing an evil that possesses animals but not cats. Recover jar fragments, repair the jar and recapture the evil.
- Current implementation is vanilla JavaScript and browser Canvas with no external runtime dependency; Phaser remains an option only if a concrete need emerges.

## Current deliverables

- [x] Record initial game concept and story.
- [x] Establish provisional technical direction.
- [x] Establish asset-credit and licensing expectations.
- [x] Add responsive Coming Soon landing page at index.html.
- [x] Capture cat types, unlockable classes and jar campaign premise.
- [x] Capture solo/co-op camera, party cohesion and menu/drop-in concepts.
- [x] Capture shared-world ownership and portable personal progression.
- [x] Capture nine-heart lives system and per-player Easy/Hard consequences.
- [x] Agree placeholder-first development and separation of rendering from mechanics.
- [x] Set 60 FPS as the target, full-viewport responsive presentation and configurable graphics preferences.
- [ ] Confirm GitHub Pages deployment settings and verify the public page.
- [x] Move the playable Catico experience to the repository root and remove the separate prototype area.
- [x] Implement a fixed cylindrical atlas, eight-direction movement, polar boundaries, east/west wrap-around and streamed sectors.
- [x] Implement controller press-to-join, independent gamepad assignment and diagnostics.
- [x] Show subtle controller/keyboard join prompts in each unused player corner.
- [x] Add solo-follow and early co-op centroid/zoom/tether camera behaviour for up to four players.
- [x] Ease outward player movement smoothly from 420 units to a full stop at the 620-unit co-op tether limit.
- [x] Add enemy pursuit, automatic close-range attacks, a simple cooldown ability and slow idle wandering when no players are nearby.
- [x] Add the starter Ginger Tabby / Sword & Shield selection and drop-in flow.
- [x] Add clickable god-mode HUD control and controller Select/Back toggle.
- [x] Replace the player placeholder block with the first original pixel-art cat soldier sprite.
- [x] Add separate screen-corner menus for each player, independent controller pause, keyboard-specific menu controls and corner-anchored hearts HUDs.
- [x] Add a versioned local world save for the fixed atlas identity, explored sectors, defeated authored enemies, collected fragments and rescued cats.
- [x] Add separate local player profiles for position, hearts, starter selection and difficulty.
- [x] Add touchscreen join, virtual joystick, Paw Power, personal menu control and landscape guidance.
- [x] Allow players to pick up their own character into the menu without pausing other players.
- [x] Add four distinct keyboard layouts for local testing (WASD, IJKL, TFVH and numeric keypad), assigned to the next available keyboard player.
- [x] Assign player corner menus by join order, independent of keyboard/controller/touch input source.
- [x] Add visible Ranger arrow and Mage orb projectiles; ranged damage is applied on projectile impact.\n- [x] Place joining and returning players at collision-free positions near the active party, with spacing between cats and a camera snap for the first solo drop-in.\n- [x] Remove the player-facing direction marker and reposition the wordmark, status controls and build label for a clearer playfield.
- [x] Add a visible build version and cache-busted game asset URLs.
- [x] Add a persistent world seed and deterministic static ground texture with flowing water highlights.
- [x] Expand deterministic world dressing with trees, bushes, rocks, reeds and winding paths.
- [x] Add smoothly blended regional colour palettes and vegetation density derived from the persistent world seed.
- [x] Fade inactive personal menus after 10 seconds and restore them on that player's next input.
- [x] Add a navigable title menu with explicit Start Adventure, Settings & Controls and Exit options; controller input no longer starts the game merely by joining.
- [x] Fix and verify Player 1 WASD/arrow movement in a browser-like input test.
- [ ] Tune movement feel, collision, camera and attack balance through hands-on testing.
- [x] Confirm three simultaneous controllers working on a desktop PC.
- [ ] Test three-controller play through Steam Big Picture/SteamOS.
- [ ] Test Steam Deck built-in controls in the browser.
- [ ] Test a USB-connected Xbox controller on Steam Deck as a separate player alongside built-in controls.
- [ ] Record browser/SteamOS mode, Gamepad API mappings, input assignment and measured frame rate for each test setup.
- [x] Expand the starter menu into a first unlocked cat/class selector.
- [ ] Expand to the full cat/class roster and player-specific weapon/loadout equipment.
- [x] Add a first local world save and separate local player profiles; host-owned online world saves and portable/cloud profiles remain future work.
- [ ] Prototype nine-heart HUD, per-player difficulty, Easy timeout and Hard permadeath/grave.
- [x] Add initial rescued-cat and fragment-based class unlock progression with local save coverage.
- [ ] Expand progression saves to full story, equipment, achievements and region state.
- [ ] Replace placeholders with final pixel art only after mechanics are validated.
- [ ] Verify the root Catico build on GitHub Pages.

## Latest update: Performance-friendly ground, join prompts and map-testing controls (v0.15.0)

Removed per-tile animated grass blades and foreground redraws in favour of reusable pre-rendered static grass textures. Personal menus now fade after 10 seconds. The central late-join panel is replaced by subtle prompts in unused player corners. Water and mountain terrain blocks player movement again; press G to toggle god mode, which ignores terrain collision, and hold B for 5× movement speed. Keyboard layout 3 uses T/F/V/H because G is reserved for god mode. JavaScript syntax and source-level feature checks passed. GitHub Pages deployment is not yet confirmed; browser performance, terrain collision and menu appearance need hands-on testing.

## Previous update: Explicit main menu and local co-op flow (v0.14.0)

The opening screen is now a navigable main menu with Start Adventure, Settings & Controls, and Exit Game. Keyboard players can navigate with Up/Down or W/S and confirm with Enter/Space. The first controller button press claims that controller for the title screen but does not start the game; use D-pad/left stick and the primary button to choose. Starting the adventure then opens the existing personal character menu, and the player must explicitly drop into the world. Settings exposes fullscreen and controller diagnostics. Source-level syntax and interaction-flow checks passed; hands-on controller/browser testing remains outstanding.

## Previous update: Living regions and local co-op focus (v0.13.0)

The world now uses its saved seed to create softly changing regional tones and vegetation density, denser long grass, trees, bushes, rocks, reeds and organic winding paths. Foreground grass is selectively redrawn over nearby cats to create the sensation of moving through long grass. Assets are deterministic from tile coordinates and the world seed, so streamed sectors rebuild consistently. Personal menus originally faded after 20 seconds without input; the current build shortens that to 10 seconds. The owning player can wake their own menu with a controller or keyboard action. The project focus is now local-only desktop/TV play; mobile and online work are deferred. Source-level JavaScript syntax validation passed; visual layout, menu timing and performance need hands-on browser/controller testing.

## Previous update: Seeded living terrain (v0.12.0)

The expanded atlas now has a repeatable environmental-detail layer. A saved world seed controls the placement of grass tufts and occasional wildflowers across grassland and meadow tiles; the same tiles regenerate the same details when sectors unload and reload. The field details sway with a subtle travelling breeze, while ocean and river tiles receive animated moving highlights. Animation is visual only and does not alter collision, terrain or gameplay. The renderer draws these details directly with Canvas, so no external art assets or dependencies were added. Source-level JavaScript syntax validation passed; visual appearance and frame-rate impact still need hands-on browser testing.

## Previous update: Ranged attack feedback and flexible three-player joining (v0.7.0)

Ranger auto-attacks now launch a visible arrow and Mage auto-attacks launch a glowing orb. Projectiles travel towards their target and apply damage on arrival, with a brief impact flash. Sword & Shield remains an immediate close-range attack. Player corner slots are assigned in join order, so controller, keyboard and touch joins all fill the next free corner. Three distinct keyboard layouts are allocated in order: WASD / Space / Escape, IJKL / U / Backspace, then T/F/V/H / R / Y. G is reserved for god mode. Press 2 or 3 to join the next available keyboard layout during play; subtle prompts sit in unused player corners. Opening a player menu picks up that cat into its original corner menu while the rest of the party continues.

The co-op tether also continues to ease movement away from teammates rather than applying a sudden speed reduction. The slowdown begins at 420 world units from the other active player's/players' average position and follows a smoothstep curve to a complete stop at 620. Movement back towards the party remains unrestricted. The curve is a first-pass tuning choice for hands-on testing.

## Previous update: Player 2 join guidance (v0.6.1)

A small prompt now appears in the opposite screen corner once Player 1 has joined. It explains that a second controller can press any button to join, or keyboard Player 2 can press **2** and then use **IJKL** to move and **U** for Paw Power. The prompt disappears when Player 2 takes the slot. This improves discoverability without changing the existing input assignment logic.

## Next milestone: Test three-player joining and ranged combat

Start with two controllers, then press **2** on the keyboard. The keyboard player should join as Player 3 using WASD / arrows without moving either controller player's corner or taking their controls. Try the reverse order too: keyboard first, then controllers. Open and close each player's menu and confirm their cat always returns to that same corner. Then unlock Ranger and Mage and watch their arrows/orbs travel to enemies before damage is applied. Also check that the co-op camera and Pack Bond remain comfortable with three cats.

Use Catico to answer these practical questions:

1. Can three players join in different orders without taking an existing player's corner?
2. Does each player's own menu pick up and return only their cat?
3. Are the three keyboard layouts clear and non-overlapping?
4. Are Ranger arrows and Mage orbs easy to see, and does damage wait until impact?
5. Does the camera keep all three cats visible as they spread out and regroup?

After that, continue the exploration/rescue loop, test touch controls on a phone or tablet in landscape, and record the controller mappings and FPS from Diagnostics. Real browser, controller and Steam Deck testing is still outstanding.

## Known limitations

- Catico is the main playable site at the repository root; it is an early mechanics build.
- GitHub Pages settings and public deployment have not been verified.
- The family has manually confirmed three simultaneous controllers on a desktop PC. Browser exit behaviour, analogue menu navigation on physical controllers, Steam Big Picture/SteamOS, Steam Deck and USB Xbox plus Deck controller testing remain outstanding. Its displayed FPS is an in-game estimate, not a verified performance result.
- The current game uses browser Canvas with no external runtime dependency. The fixed atlas identity, explored sector coordinates, defeated authored enemy spawns, collected fragments and rescued cats are saved locally. Most other world events and story progression are not yet persisted. Phaser 3 remains a provisional option for the fuller game and has not been installed or verified.
- The current build has a small first-pass unlockable roster and simple combat/camera/co-op logic. The full target cat/class roster, equipment/loadouts, difficulty/lives consequences, quests, bosses, region gates, cloud saves and the wider RPG systems are not implemented.
- The final cat roster, classes, personalities, story details and future mobile/online support remain design concepts to refine.


### v0.4.0 — Independent corner menus

- Replaced the single shared pause overlay with separate per-player corner menus.
- Controllers join into their own menu; Gamepad button 9 toggles only that controller's menu and button 0 confirms menu choices.
- Keyboard Player 1 uses Escape / WASD and Space; keyboard Player 2 uses Backspace / IJKL and U.
- Added corner-anchored personal HUDs and hearts; cats animate into the world from their menu corner.
- Removed the global Pause button to avoid pausing the wrong player.
- Validation: JavaScript syntax check and simulated keyboard/controller menu interaction passed. Real browser, physical controller, Steam Deck and GitHub Pages verification remain outstanding.


### v0.5.0 — Persistent saves and touchscreen input

- Added versioned local world storage: stable fixed-atlas ID, explored sector coordinates, defeated enemy spawn IDs, collected fragment IDs and rescued-cat records.
- Added separate local player profiles by player slot, storing last position, current hearts, starter selection and difficulty setting.
- Added periodic autosave and save-on-page-hide, plus a visible save status indicator.
- Added a touchscreen join option, virtual joystick, ability button and personal menu button. Touch controls are shown only for a joined touchscreen player on coarse-pointer devices.
- Added a portrait-orientation hint recommending landscape.
- Validation: JavaScript syntax passed. Simulated storage round-trip (world seed, defeated enemies, player position and hearts) and touch pointer input passed. Real browser and physical device testing remain outstanding.


### v0.6.2 — Smooth co-op tether

- Replaced the abrupt 12% movement clamp with a smoothstep slowdown for outward movement.
- Slowdown starts at 420 world units and reaches zero outward movement at 620 units.
- Movement towards the party is never slowed by the tether.
- Validation: JavaScript syntax and numerical curve checks passed; hands-on multiplayer/controller testing remains outstanding.


### v0.6.1 — Player 2 join guidance

- Added an on-screen late-join prompt in the opposite corner after Player 1 joins.
- Explained second-controller press-any-button joining and keyboard Player 2's 2 / IJKL / U controls.
- The prompt hides once Player 2 has joined.
- Validation: JavaScript syntax and static UI/control wiring checks passed; real browser and physical controller testing remain outstanding.


### v0.6.0 — Rescue and discovery progression

- Added collectible jar fragments and stranded-cat rescues to deterministic world chunks. Pickups are automatically collected by proximity.
- Persisted collected fragment IDs, rescued-cat records and total fragments in the world save.
- Added five playable cat types (Ginger Tabby plus four rescued breeds), unlocked in each participating active player's personal profile.
- Added Sword & Shield, Ranger (3 fragments) and Mage (6 fragments), with different attack range, cadence, damage and Paw Power tuning.
- Added three possessed-animal enemy variants: rabbit, fox and boar, with distinct speed/health/size and placeholder silhouettes.
- Expanded each player's menu to cycle their personally unlocked cat and class. Cat choice changes placeholder colour.
- Validation: JavaScript syntax and simulated save/load tests for fragments, rescued cat unlocks and persistent world state passed. Physical browser/controller/mobile testing remains outstanding.


## Previous update: Safe party spawning and HUD layout (v0.8.0)

Joining and returning players are now placed near the active party using a search for a safe position. The search loads nearby generated chunks and avoids obstacles, enemies and other active players. This prevents players from landing inside terrain or directly on top of a teammate. When the first player drops in, the camera snaps to that player's spawn position instead of panning from a stale camera origin. The drop animation ends at the player's actual screen position.

The directional triangle has been removed from the placeholder cats. The top-left Catico wordmark is hidden; FPS, save status, diagnostics and fullscreen controls have moved to the bottom-right. The build label is centred along the bottom edge with a higher display layer so it remains visible above the lower screen shading.


## Latest update: Co-op menus and giant atlas (v0.11.0)

The fixed cylindrical world reached 16,384 × 8,192 world units in v0.10.0 and is now 163,840 × 81,920 world units in v0.11.0 (100 times the previous area). Longitude wraps east/west; latitude is bounded by the polar edges. The authored atlas in `world-map.js` defines continent outlines, mountain regions, deserts, forests and river paths. The first pass uses climate bands to create polar ice, tundra, temperate land and warmer central regions. For exploration testing in v0.10.0, players can cross all terrain including water and mountains. Enemies still collide with these obstacles, attempt a small set of nearby steering directions around them, and enter a timed idle state when no viable local step is available.

The world is divided into 320 × 160 sectors. Each sector contains 8 × 8 terrain tiles and is reconstructed from fixed map data when needed. Sectors outside the active party/camera radius are unloaded from the active sector cache. Authored fragments, rescued cats and enemy encounters are tied to fixed world coordinates.

A compact whole-world minimap is displayed in the lower-right, with a cached coarse fog overlay, a starting-area marker, party markers and a live world-unit coordinate plus sector ID. Its raster overview is deliberately kept low-resolution for performance; interactive zoom is a later task. Coordinates are X000000–X163839 and Y000000–Y081919; sectors are Q000-000 through Q319-159. Press F4 to toggle sector grid labels in the playfield.

Existing player unlock/profile data is retained. On migration from the v0.9.0 atlas, saved player coordinates are scaled to their corresponding positions in the larger world, exploration fog is reset for the expanded sector grid, and the old atlas world record is backed up under `catico.world.atlas.v1`. The expanded atlas uses a new save identity.

Validation for this milestone: JavaScript and atlas-data syntax parsing and source-level checks passed. The family has tested three simultaneous controllers successfully on a PC. Browser exit behaviour, analogue-stick navigation on physical devices, wrap-around, mobile HUD and Steam Deck testing remain outstanding.
\n\n## v0.22.1 — Enemies and action combat\n\n- Newly loaded land sectors receive one or two deterministic wild enemy encounters in addition to authored encounters. Stable IDs are saved on defeat so revisiting a sector does not respawn defeated wild enemies.\n- A (button 0): short jump animation and landing ring.\n- B (button 1): stronger focused strike against one nearby enemy, with a brief target lock and slash effect.\n- Y (button 3): low-damage multi-enemy Mob Burst with an expanding mint ring.\n- X (button 2): class-specific special — Sword & Shield Pawquake, Ranger triple-shot volley, or Mage Arcane Nova.\n- Moved controller god-mode toggle to Select/Back (button 8); keyboard G and the clickable HUD toggle remain.\n- Added keyboard equivalents for each of the four layouts.\n- Validation: source inspection confirms action edge-triggering, cooldowns, deterministic wild encounter IDs and persistent defeat tracking. No live browser or physical-controller test has been run in this change.\n

## Completed world-design milestone: Pawhaven Isle (v0.33.0)

The family agreed to preserve the existing **163,840 × 81,920** atlas scale and redesign its geography as an archipelago; the first authored Pawhaven geography is now implemented in v0.33.0. Pawhaven Isle now surrounds the existing start coordinate (X81920, Y40960) as the first authored home island. Its zones are Whiskerwick Village, Sunwhisker Meadows, Mushroomwood, Pawprint Coast, Northwatch Hills and Lighthouse Headland. Hollowroot Burrow, the Old Lighthouse, Shipwreck Cove, Northwatch Lookout and Gullrock Islet have authored landmark coordinates. The island keeps an approximate 30,000 × 25,000-unit footprint.

Whiskerwick is a growing persistent village. Rescued cats and completed quests gradually add residents, buildings, services and harbour activity. The party will discover one damaged ship, repair and retain it throughout the campaign, actively sail between islands, and eventually upgrade that same vessel into an airship. Sailing unlocks the wider archipelago; flight later unlocks mountain peaks and sky destinations. Ordinary exploration remains open, with story/transport gates reserved for special locations and otherwise inaccessible terrain.

The first planned campaign slice is: begin in Whiskerwick, explore the meadows and Mushroomwood, discover and complete the first small dungeon (working title Hollowroot Burrow), rescue cats, investigate the Old Lighthouse, find Shipwreck Cove, repair the ship and make the first voyage. The initial authored geography is now implemented in v0.33.0. Shipwreck interaction, sailing, village growth, dungeon gameplay and airship travel remain future milestones.

Next implementation work: create the first visible Whiskerwick buildings and NPCs; add Hollowroot Burrow as a playable dungeon; introduce the shipwreck discovery and repair quest; then implement the persistent ship and active sailing. Later work can add village growth, neighbouring island access, ship upgrades and airship flight. Preserve the current sector-streaming approach and atlas dimensions.



## v0.33.0 — Pawhaven and first archipelago geography

The fixed atlas now has a detailed Pawhaven coastline centred on the unchanged X81920/Y40960 starting point. Added authored zone identities for Whiskerwick Village, Mushroomwood, Northwatch Hills, Sunwhisker Meadows, Lighthouse Headland and Pawprint Coast, plus landmark data for Hollowroot Burrow, the Old Lighthouse, Shipwreck Cove, Northwatch Lookout and Gullrock Islet. Added a small Mushroomwood forest patch, a compact Northwatch rocky ridge, an offshore islet and separate polar island chains. The minimap now marks Whiskerwick and the Old Lighthouse; entering named areas displays a location toast.

The atlas remains 163,840 × 81,920 world units with the same sector grid and wraparound. The save identity advances to catico-atlas-v4 while retaining compatibility with previous fixed-atlas saves. Character profiles retain their saved locations when still on walkable land; positions now in ocean, rivers or impassable mountain terrain safely return to Pawhaven without losing unlocks.

**Not implemented yet:** shipwreck interaction, sailing, ship upgrades, village building/resident progression, dungeon interiors/boss, boat-only traversal enforcement or airship flight. This milestone is the authored geography and location-data foundation only.

Validation: JavaScript and atlas data syntax, starting-coordinate terrain, authored landmark bounds and existing feature land placement checks passed. No live browser, controller or GitHub Pages visual test has been performed.
