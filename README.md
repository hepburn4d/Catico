# Catico

**Catico** is a family-made browser game about cats saving the world. The long-term vision is a colourful three-quarter top-down pixel-art action RPG for solo play and local co-op with up to four players.

The game now lives directly at the repository root and is served from the main GitHub Pages address. The current playable build is **v0.33.0**; its version is also shown at the bottom of the game screen. This build removes generated footpaths and introduces an eight-panel pixel-art ground atlas mapped to grass, meadows, forests, beaches, desert, rocky ground, tundra and snow, with seeded 4×4 texture variation, cached shared source tiles and a lightweight procedural fallback, plus six substantially enlarged pixel-art tree variants and five bush variants from the nature atlas, with a corrected crop for the yellow-flowered bush, with solid tree-trunk collision and depth-aware foliage rendering. Fractured island coastlines and the existing world scale, zones and story locations are retained:

**https://hepburn4d.github.io/Catico/**

## Play

The title screen contains only three actions: **Continue** (shown when a character save exists), **New Game** (clears local world and character progress), and **Exit Game**. Continue returns the first saved character directly to the world.

On the title screen, a controller's first button press only claims it for menu navigation. Use its D-pad or left analogue stick to choose an option and the primary button to confirm. Keyboard players can use Up/Down (or W/S) and Enter/Space. Once the adventure has started, additional controllers can join by pressing any button. Each player gets a separate menu in their own screen corner. Walk over golden jar shards to collect them and approach stranded cats to rescue them.

- **Keyboard layout 1:** WASD or arrow keys; Space to jump, Q to toggle focused mode, E to toggle mob mode, N to toggle special mode; Escape opens that player's menu with a short pull-to-corner animation. Use W/S or arrows to move between cat, class and drop-in choices; Space or Enter confirms.
- **Join the next player after the game has started:** press any button on an unassigned controller, or press **2**, **3** or **4** on the keyboard. Subtle prompts appear in unused player corners to show where another player can join. The next player always receives the next free screen corner, regardless of input type.
- **Keyboard layouts are assigned in order of availability:** WASD / Space / Escape; IJKL / U / Backspace; TFVH / R / Y. G is the keyboard god-mode toggle, so keyboard layout 3 uses V for down. If two controllers join first, the next keyboard player gets WASD.
- **Keyboard layout 2 menu:** Backspace opens/closes that player's own menu with the pull-to-corner transition. Use I/K to move between choices; U jumps, O focuses an attack, P uses the mob ability and semicolon uses the special power.
- **Keyboard layout 3 menu:** Y opens/closes that player's own menu with the pull-to-corner transition. Use T/V to move between choices; R jumps, Z focuses an attack, X uses the mob ability and C uses the special power. Y opens the menu.
- **Keyboard layout 4:** use the numeric keypad (8/4/5/6 to move, 0 to jump, 1 for focused attack, 3 for Mob Burst, 5 for special power, Decimal to open the menu; 8/2 to navigate the menu). Press **4** to join the fourth keyboard player.
- **God mode:** press **G** on the keyboard, **right bumper** on a controller (standard Gamepad button 5), or click the **GOD MODE** button to toggle terrain collision on/off. The button shows whether god mode is active.
- **Controller:** press any button on an unassigned controller to open that player's corner menu. Use the D-pad or left analogue stick and primary button (standard Gamepad button 0) to navigate the menu, cycle cats/classes and drop into the world. The controller's Menu/Start button (standard Gamepad button 9) opens or closes only that player's menu. Player 1 also has an **Exit game** option in their menu. Browsers may block webpages from closing tabs they did not open, in which case use the browser's own close control.
- **Diagnostics:** F3 opens the controller panel.
- **Fullscreen:** use the Fullscreen button.

Each player can be picked up independently while the world continues for anyone still playing. The global Pause button has been removed so one player cannot accidentally open another player's menu. Enemies wander until a player is within 256 world units, chase until the target is more than 512 units away, then return to wandering. Up to four local players can join. Keyboard layouts are allocated to whichever player joins with a keyboard, so controllers and keyboard players can join in any order without taking another player's corner.


## Sound

Build v0.33.0 adds original, procedurally synthesised menu clicks and jump sounds, plus a soft breeze/leaf-rustle ambience with occasional birdsong. Use the **SOUND: ON/OFF** button in the top bar to mute or restore it. Audio is generated locally with the browser Web Audio API; no external sound files or services are used. Browsers may require a first click/tap or keyboard interaction before audio can play.

## Current build

The root page is the live Catico game. The first player character now uses an original pixel-art grey tabby soldier, wearing silver armour and a red scarf-cape and carrying a sword and paw-emblem shield. Front, back and side-facing views are included; left-facing movement mirrors the side view. Trees/obstacles and enemies still use simple prototype artwork. Cats can walk behind trees and bushes, which draw over characters standing on their far side. Cats can walk behind trees and bushes, which now draw over characters on their far side.
- The fixed authored atlas contains continents, polar climates, forests, deserts, rivers and mountains. Water and mountains block player movement by default; press **G** to toggle god mode and pass through terrain while exploring. Hold **keyboard B** for 5× movement speed, or toggle 5× speed with controller **right trigger** (Gamepad button 7). Enemies continue to respect terrain obstacles.
- The world wraps east/west; the north and south ends are polar boundaries.
- The starting meadow is at X81920, Y40960 near the expanded map centre. Water and mountains block players by default; use G for god mode when scanning the map.
- Green fields now use a lightweight static, seed-varied grass texture instead of animated individual blades. Seeded trees, bushes, rocks and reeds add variety. Trees and bushes use their ground-level base as a depth anchor, so cats can pass behind them and reappear in front when walking below them. Regional palettes and vegetation density drift gradually across the map. Ocean and river tiles have continuously moving water highlights. Decoration is rebuilt from the saved world seed, so returning to an area produces the same layout.
- A player who leaves their cat in their personal menu for 10 seconds without interacting sees that menu fade away. Their next controller or keyboard menu input brings it back; their cat remains safely out of the world.

The current build uses a consistent pixel-console UI palette with squared panels and a cyan focus highlight. God mode can be toggled with keyboard G, controller right bumper (Gamepad button 5) or the on-screen HUD button. The current build includes the pixel-art cat soldier player sprite, individual player menus with cat/class selection, A-button jump animation, B-button focused mode, Y-button area mode and X-button class-special mode, all with automatic repeat and prototype visuals, repeatable wild enemies across explored land sectors, visible Ranger arrows and Mage orbs that travel to enemies before applying damage, four-player join-order corner assignment and four keyboard layouts, static textured ground and animated water, a persistent exploration loop with collectible jar fragments and rescued cats, three combat classes, five playable cat types including the starter, three corrupted animal enemy variants, independent player profiles and world saves, keyboard/controller local co-op controls, and the existing local co-op camera and combat foundation. The build number is centred at the bottom of the screen. Press **G** to toggle god mode (ignore water and mountain collision), and hold **keyboard B** or toggle controller right trigger to move at 5× speed while scanning the map.

This is an early playable foundation, not the full RPG yet. The expanded fixed atlas identity, explored sectors, defeated authored enemy spawns, collected fragments and rescued cats now persist locally, but most world state and story progression are not yet implemented. Player profiles locally retain position, hearts, unlocked cats/classes and selected cat/class; cloud sync and cross-device progression are not implemented. The prototype roster currently includes Ginger Tabby plus unlockable Tuxedo, Calico, Black Cat and Siamese cats, and Sword & Shield, Ranger and Mage classes. Ranger unlocks after three jar fragments and Mage after six. This is an initial progression slice, not the full target roster of around 20 classes. Equipment, missions, bosses, the full lives/difficulty system, all 20 planned classes, cloud saves and online play are not implemented. The current implementation uses browser Canvas and has no external runtime dependencies. Existing player profiles are retained; positions from the old endless world are safely reset to the atlas starting area on first entry. We can decide whether to move to Phaser or keep the lightweight custom renderer as the game grows.

## The fixed world atlas

Catico now uses a fixed, authored cylindrical world rather than endless procedural terrain. The atlas is 163,840 × 81,920 world units, divided into 320 × 160 sectors (ten times each dimension and 100 times the area of v0.10.0). Travelling east or west wraps around the world; the north and south edges are polar regions. Continents, mountains, forests, deserts and rivers are authored in `world-map.js`.

A compact minimap in the lower-right shows the whole world, explored sectors, the starting location and party positions. Beside it, the game reports exact world coordinates (`X000000–X163839, Y000000–Y081919`) and sector coordinates (`Q000-000–Q319-159`). Press **F4** to toggle the sector grid and labels in the playfield. See [WORLD_MAP.md](WORLD_MAP.md) for the coordinate system and instructions for requesting terrain edits.

Nearby sectors are loaded around the party/camera and distant sectors are unloaded. They are rebuilt from the fixed atlas data when revisited, so terrain remains consistent. Existing player unlocks and profiles are retained. Positions from the previous atlas are scaled to the corresponding location in the larger world; explored-sector fog is reset because sector coordinates now cover a larger atlas.

## The story we're building towards

A cat knocks an ancient jar off a shelf and accidentally releases an ancient evil. The evil possesses animals throughout the world, but cats are immune. The cats must rescue others, recover the scattered jar fragments, repair the jar and capture the evil. New Game+ brings back the same fateful jar incident.

## Agreed game direction

- Every hero is a cat. Start as a ginger tabby and rescue other cat types to unlock them.
- Begin with Sword and Shield; discover and unlock a target roster of around 20 RPG classes.
- Move while characters automatically attack nearby enemies.
- Use two main buttons to manage attack modes and abilities.
- Play solo or in local co-op with up to four players on one computer.
- Stay close to teammates to gain cooperative strength bonuses.
- Each player can open their own small menu without pausing the other players.
- Explore connected regions, rescue cats, defeat bosses and find jar fragments.

## Platforms and performance

The current focus is a local-only game for desktop PC and TV play, including Steam Big Picture/SteamOS and controllers such as 8BitDo. Mobile and online play are deliberately out of scope for now; existing touch scaffolding is retained but will not drive near-term development. The target remains 60 FPS on the local hardware we test.

## Project documentation

- [GAME_DESIGN.md](GAME_DESIGN.md) — agreed game vision and design decisions.
- [PROJECT_STATUS.md](PROJECT_STATUS.md) — implemented features, next steps and known limitations.
- [CHANGELOG.md](CHANGELOG.md) — development history.
- [ASSET_CREDITS.md](ASSET_CREDITS.md) — third-party asset sources and licences.\n- [WORLD_MAP.md](WORLD_MAP.md) — atlas dimensions, coordinates, sectors and world-editing guide.

## Development principles

- Build small playable increments and test on the actual target setup.
- Validate mechanics with placeholders before producing polished art.
- Keep the game free and use free/open-source technology and appropriately licensed assets.
- Maintain a playable build as the game grows.
- Involve the family in creative decisions.
- Record third-party asset sources and licences in ASSET_CREDITS.md.
- Do not add a formal project licence without an explicit decision.


## v0.4.0 — Independent player corners

Each player has an independent menu anchored to their own screen corner. Controllers join with any button, use the menu/Start button (Gamepad button 9) to pick up or return their own cat, and use A / the primary button to select and drop in. Keyboard Player 1 uses Escape and keyboard Player 2 uses Backspace; their movement keys also navigate their own menu. Player HUDs, including each cat's nine hearts, stay in each player's corner. A cat visibly drops in from the corner where its menu was shown.


## v0.5.0 — Persistent worlds and touch controls

- Catico stores a versioned world save and separate local player profiles in browser storage.
- The world seed, discovered chunk list and defeated enemy spawns persist across reloads. Returning to a saved area keeps its generated layout and defeated enemies stay defeated.
- Player profiles save their last position, hearts, selected starter character and difficulty setting separately by player slot.
- Saves are written automatically during play and when the page is hidden or closed. A small status in the top bar reports whether the world loaded or has been saved.
- Added an optional touchscreen player with a virtual movement stick, a Paw Power button and a personal menu button. Touch controls appear when a touchscreen player joins. A portrait hint recommends landscape orientation.

Saves are local to the browser/device. They are not cloud-synchronised or shared between devices yet. Clearing browser site data can remove them.


### Touchscreen controls

On a phone or tablet with a touchscreen, choose **Join on this touchscreen**. Use the virtual joystick at the lower left to move and **Mob Burst** at the lower right to hit nearby enemies, and **Menu** above it to pick up or return your cat. Landscape orientation is recommended. Keyboard and controller controls remain available.


## v0.6.2 — Smooth co-op tether

- Replaced the abrupt movement clamp with a smooth slowdown curve as players move away from the party.
- Outward movement starts easing at 420 world units and reaches a full stop at 620; movement back towards teammates is never restricted.

## v0.6.1 — Clear Player 2 join prompt

- Added a persistent opposite-corner prompt after Player 1 joins, explaining that Player 2 can press any button on a second controller or press **2** on the keyboard.
- The prompt also shows the keyboard Player 2 controls (IJKL movement and U for Paw Power) and disappears once Player 2 has joined.

## v0.6.0 — Rescue and discovery progression

- Explore deterministic chunks to find golden jar fragments and stranded cats. Walking close automatically collects/rescues them.
- Fragment collection and rescued-cat records are saved in the shared local world save. A fragment/cat already collected in that world does not respawn after a reload.
- Rescued cats unlock playable cat types in each active local player's own profile: Tuxedo, Calico, Black Cat and Siamese join Ginger Tabby.
- Three jar fragments unlock Ranger; six unlock Mage. Class unlocks are recorded per player profile and shared with active local party members who take part in the find.
- The menu now cycles through each player's unlocked cats and classes. Cat choice changes the placeholder cat colour; class choice changes attack range, cadence, damage and automatic attack behaviour.
- Added possessed rabbit, fox and boar enemies with different speed, size and health, plus distinct placeholder silhouettes.

All artwork remains original placeholder geometry. Rescue and fragment spawn rates, unlock thresholds and class balance are first-pass tuning values.


### Pack Bond co-op bonus

When two or more active cats stay within 220 world units of an ally, they build a positive Pack Bond. At close range this gives up to 10% more attack/ability damage and up to 10% faster attack and ability recovery. A subtle ring and **PACK BOND** HUD label show when the bonus is active. There is no penalty for separating; the bonus simply fades away.


## v0.7.0 — Ranged attack feedback and three-player joining

Ranger auto-attacks now fire a visible arrow and Mage auto-attacks launch a glowing orb. Both travel towards the selected enemy and apply damage only when they arrive. A small impact effect marks the hit. Sword & Shield remains a direct close-range attack.

Players are assigned screen corners in the order they join, no matter whether they use a controller, keyboard or touchscreen. Opening a player's menu brings that player back to their own corner; other players keep their corners. Keyboard layouts are allocated to the next available set: WASD / Space / Escape, IJKL / U / Backspace, then TFVH / R / Y. G is reserved for god mode, so layout 3 uses V for down. These are keyboard layout numbers, not fixed player numbers. Press 2 or 3 to add the next available keyboard player during a session. This makes WASD available to the third player when two controllers have joined first.


## v0.8.0 — Safer spawning and cleaner screen layout

New and returning cats now spawn at a clear position near the active party. The game checks generated terrain, nearby enemies and other players before choosing a position, so a player should not appear inside an obstacle or directly on top of a teammate. A returning solo player resumes near their saved location, and the camera centres on that position rather than sweeping across the map to catch up. The drop-in animation now finishes at the cat's actual world position.

The placeholder direction arrow has been removed from cats. The top-left Catico wordmark is hidden during play; FPS, save status, diagnostics and fullscreen controls sit at the bottom-right. The build number is centred along the bottom edge and layered above the lower screen shading.
\n\n## v0.20.0 — Enemies and four-button combat\n\n- Added deterministic wild enemy encounters to newly explored land sectors, alongside the authored encounters. Defeated wild enemies remain defeated in the local world save.\n- Added controller actions: **A** jumps, **B** focuses a single nearby enemy for a stronger hit, **Y** releases a lower-damage area burst, and **X** triggers a class-specific special.\n- Added visible jump, focused slash/target lock, expanding mob pulse, Ranger triple-shot, Mage Arcane Nova and Sword & Shield Pawquake effects.\n- Controller **Select/Back** (Gamepad button 8) now toggles god mode; keyboard G and the clickable HUD toggle remain unchanged.\n- Added matching keyboard action bindings for all four player layouts.\n- Validation: source-level checks of action mappings and deterministic encounter IDs passed. Live browser/controller testing remains outstanding.\n

## Pawhaven and the archipelago

The atlas remains **163,840 × 81,920 world units** (320 × 160 sectors) with east-west wraparound. Its geography is now authored as separated island groups rather than continuous polar ice shelves. Pawhaven Isle surrounds the original starting coordinate (X81920, Y40960) and contains named areas: Whiskerwick Village, Mushroomwood, Northwatch Hills, Sunwhisker Meadows, Lighthouse Headland and Pawprint Coast. The Old Lighthouse, Hollowroot Burrow, Shipwreck Cove and Gullrock Islet are recorded as authored landmark locations. Entering a named Pawhaven area displays its name.

This is the first geography pass, not yet the complete sailing campaign. Other islands remain separated by ocean; ship ownership, sailing, village growth, dungeon interiors and airship travel are future implementation milestones. Existing player profiles are retained. If a saved position now falls in ocean, a river or impassable mountain terrain, that character safely returns to the Pawhaven starting point while retaining their unlocks.
