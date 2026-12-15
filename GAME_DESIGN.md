# Catico — Game Design

_Last updated: 2026-12-15_

## 42. Ground texture performance\n\nGround atlas cells are cached as a small shared set of 64×64 canvases (16 variants per distinct biome panel). Terrain tiles reference those shared canvases rather than allocating one canvas per tile. The 4×4 block transform maps tile coordinates to cached source cells deterministically. The camera retains only a modest margin beyond the visible viewport to limit active sectors while allowing large tree canopies to render at screen edges.\n\n## 41. Ground texture atlas\n\nThe ground atlas at `assets/catico-ground-texture-atlas.png` contains eight terrain panels mapped to grass, meadow, forest floor, beach, desert, rocky ground, tundra and snow. Rocky shore, cliff and mountain share the rocky panel; ice uses snow. Each biome is sampled as 64-pixel source cells arranged into seeded 4×4 blocks with deterministic rotation and mirroring. A small seeded grain overlay adds tile-level variation. The block transform preserves coherent neighbouring source cells, and coordinate-based seeding keeps streamed terrain stable. The previous procedural texture generator remains as an image-loading fallback.\n\n## 36. Audio foundation

The initial sound layer uses original browser-generated audio rather than external files: short interface clicks, a soft upward jump tone, and an optional nature ambience built from filtered wind/rustle noise with occasional birdsong. A persistent in-game sound toggle controls all audio. Future sound design can replace or extend these prototypes with authored effects and regional ambience.

## 40. Tree sprite scale and collision display\n\nTree artwork is rendered at approximately 110 × 142 world units multiplied by its deterministic per-tree size factor, making trees substantially taller and wider than player cats. Tree-trunk collision remains active but its debug-style grey obstacle marker is never drawn in the normal world view.\n\n## 39. Atlas sprite cleanup\n\nThe yellow-flowered bush uses a narrower source rectangle to exclude a detached neighbouring foliage fragment visible in the uploaded atlas. Further sprite-by-sprite visual inspection is still required.\n\n## 38. Nature sprite atlas\n\nThe initial environment atlas supplies six green tree variants (including flowering broadleaf and pines) and five bush variants. Trees and bushes are drawn from transparent sprite regions; rocks and reeds retain their existing procedural renderers. The atlas is loaded as a single image so it does not create per-sprite network requests.\n\n## 37. Tree collision

Tree trunks are solid movement obstacles, sized to the visible trunk rather than the full canopy. Players should be able to move around a tree, but not pass through its trunk; foliage remains a visual depth layer. Bushes remain traversable.

## 1. High concept

An original browser-based, three-quarter top-down pixel-art action RPG about cats saving the world from an ancient evil accidentally released when a cat knocks a mysterious jar from a shelf.

Cats are immune to the evil's possession of animals. Players explore, rescue cats, unlock cat types and classes, recover scattered jar fragments, repair the jar and capture the evil. The tone should be adventurous, funny, warm and occasionally chaotic.

The first target is a browser game launched through Steam Big Picture or SteamOS Gaming Mode, played on one computer with one to four local players using separate controllers. The **Steam Deck is an explicit target test device**, using both its built-in controls and an external USB Xbox controller. Also test a desktop PC with controllers. Design the architecture and presentation so mobile/tablet support and remote play can be added later without rebuilding the game.

## 2. Design pillars

1. **Cats are the heroes:** Every player character is a cat. Cat types replace conventional fantasy races.
2. **Together is better:** Co-op proximity creates meaningful bonuses and shared moments.
3. **Easy controls, lively combat:** Movement plus two main buttons; characters automatically attack when enemies are in range and their attack is ready.
4. **Rescue and unlock:** Rescuing cats expands the roster; exploration and achievements unlock classes.
5. **Playful chaos:** Bosses use cat-themed tricks and each character has a generated personality that can produce surprising, readable behaviours.
6. **A world worth exploring:** Discover regions, jar fragments, secrets, missions and corrupted animals.
7. **Build and test incrementally:** Keep the game playable throughout development and involve the family in decisions.

## 3. Story and campaign

### Opening

A cat knocks an ancient jar off a shelf. The jar breaks and releases an ancient evil. The evil spreads through the world, possessing animals; cats are mysteriously immune. The jar's fragments are scattered across the world.

The cats must explore, rescue other cats, recover the fragments, repair the jar and recapture the escaped evil.

### New Game+

New Game+ deliberately echoes the original opening: the same cat knocks the jar off the shelf again. This is a recurring story joke and an opportunity for variations that acknowledge the previous adventure.

### Story structure

The long-term campaign is built around discovering regions and recovering jar fragments. Each region can introduce corrupted wildlife, rescued cats, local characters, a boss and a fragment. Exact world lore and the identity/nature of the evil remain open for creative development.

## 4. Player characters: cat types

Every player character is a cat. Cat types function like RPG races, with visual identity and potentially small passive gameplay differences.

- The default starting character is a ginger tabby.
- Additional cat types are unlocked by rescuing cats during the adventure.
- The rescued-cat roster becomes a collection of playable characters.
- Candidate types include mog, tabby, calico, black cat, tuxedo, Siamese, Maine Coon and others. These are examples, not a final roster.
- Avoid making one type strictly better; bonuses should be distinct but balanced.

A newly created character also receives a randomly generated personality. The player does not know all of its quirks until they are encountered in play for the first time. Personality effects should be amusing, legible, fair and recoverable rather than constantly taking control away from the player.

## 5. Classes and progression

The initial class is **Sword and Shield**. More classes are unlocked through exploration, discoveries, challenges, rescues or other campaign milestones.

The target is approximately 20 classes, each with a recognisable combat identity, automatic attack pattern and ability options. Candidate classes:

1. Warrior
2. Rogue
3. Mage
4. Warlock
5. Monk
6. Knight
7. Ranger
8. Cleric
9. Paladin
10. Necromancer
11. Druid
12. Berserker
13. Bard
14. Summoner
15. Engineer
16. Assassin
17. Alchemist
18. Shaman
19. Spellblade
20. Beastmaster

This is a starting brainstorm, not a locked roster. Class balance, unlock conditions, names and abilities will be designed iteratively. Classes should change how a cat fights, not just adjust statistics.

## 6. Controls and combat

### Core input

Keep the controls deliberately simple:

- **Movement:** virtual joystick on touch, left stick/D-pad on gamepad, and keyboard layouts allocated in order of availability: WASD, IJKL, then T/F/V/H. G is reserved for the god-mode testing toggle. Keyboard layouts belong to input sources, not fixed player numbers, so a keyboard player can join after one or two controllers.
- **Button 1:** changes/selects the current attack type or attack mode.
- **Button 2:** changes/selects or activates an ability option.

The v0.20.0 action mapping is A jump, B focused single-target attack, Y multi-target Mob Burst and X class-specific special. For map testing, G toggles god mode (ignores water/mountain collision), as do controller Select/Back (standard Gamepad button 8) and the clickable HUD button. Holding keyboard B applies 5× movement speed. Menus and interactions should remain simple and accessible.

### Automatic combat

Combat takes inspiration from the approachable automatic-attack loop of Vampire Survivors:

- The character automatically attacks eligible enemies when they are in range and the attack is ready.
- Class and equipped attack mode determine target selection, range, cadence, projectile/melee behaviour and effects.
- Players focus on positioning, movement, choosing attack modes and managing abilities rather than repeatedly pressing an attack button.
- Attacks must be visually readable, satisfying and understandable on a small screen. Ranged attacks should show a projectile travelling from the cat to its target, with damage applied on impact rather than immediately when the attack is selected.

This is inspiration for the auto-attack mechanic only; the game, characters, art, progression and content are original.

### Prototype implementation: ranged projectiles and local player joining

The first ranged implementations are Ranger (a fast arrow) and Mage (a slower glowing orb). Their projectiles track the target while travelling and only apply damage when they arrive. Sword & Shield remains a direct close-range attack. These are placeholder visual effects and first-pass speeds, not final class art or balance.

Local player corner slots are assigned in join order, regardless of whether a player joins by controller, keyboard or touch. Each player retains that corner when opening their independent menu. Keyboard layouts are allocated to the next available keyboard participant: WASD / Space / Escape, IJKL / U / Backspace, then T/F/V/H / R / Y, with a fourth numeric-keypad layout. G is reserved for the god-mode testing toggle. Subtle join prompts appear in unused player corners and disappear when those slots are filled. This allows a keyboard player using WASD to join after two controllers without conflicting with another keyboard player.

## 7. Solo and co-op camera

### Solo

Use a smooth following camera. The camera tracks the single active player and the world scrolls around them.

### Local co-op on one screen

When multiple players are active:

- The camera centres on the average position (centroid) of the active players.
- It smoothly zooms out as players spread apart, up to a defined maximum zoom-out limit.
- A soft team tether eases movement that takes a player farther from the party: slowdown begins at 420 world units and follows a smooth curve to a complete stop at 620. Movement back towards teammates remains unrestricted, so regrouping is always possible.
- As players regroup, the camera smoothly zooms back in.
- The current exploration world is unbounded, so the camera follows freely without clamping to an outer map edge. Individual generated regions should still keep terrain and collision data available around the active party.

The maximum separation and zoom range will be tuned through playtesting. Camera behaviour should avoid sudden jumps and keep all active players visible.

### Co-op cohesion bonuses

Being near teammates should make the group stronger and reward cooperation. Possible systems include:

- A shared **Pack Bond** or **Pride** aura that grows stronger when players stay close.
- Small bonuses to damage, defence, attack speed, ability recharge or healing while in formation.
- Cooperative ability interactions, such as combined effects or stronger support.
- Clear visual feedback showing when the proximity bonus is active.

The bonus should encourage staying together without making brief exploration or repositioning feel like punishment. Exact radius, scaling and chosen bonuses are open for balancing.

## 8. Bosses, chaos and cat personalities

### Expressive cat visuals and Murder Mode

The visual perspective is a **slightly angled three-quarter top-down view**, rather than a directly overhead view. The camera should still make navigation and the surrounding world easy to read, while the character sprite is oriented so players can see the cat's face and expressions during normal play.

Cats should have clearly visible eyes, ears, muzzle and tail. Their eyes should be capable of expressive animation. One deliberately dramatic visual state is **Murder Mode**: the pupils dilate until the eyes appear almost entirely black, potentially accompanied by a lowered head, focused posture or twitching tail. This is currently a visual/gameplay concept, not a confirmed combat mechanic. It may later become a temporary combat state, personality quirk or class ability; its trigger, duration and gameplay effects are undecided.

The world, characters, enemies and interface should share a consistent, colourful pixel-art style. The interface uses a restrained deep-teal/forest palette with warm cream text, leaf-green and gold accents, coral for danger, and cyan for controller focus; panels and buttons use crisp square edges. The first player sprite is a grey tabby soldier with silver armour, gold trim, a red scarf-cape, sword and paw-emblem shield. It currently has front, back and side-facing views; left-facing movement mirrors the side view. Prioritise readable silhouettes, expressive sprite animation and strong contrast. Idle details such as blinking, ear twitches and tail movement can bring cats to life without obscuring gameplay.

Bosses should have memorable mechanics that play with feline instincts, not just larger health bars.

Examples to explore:

- **Laser pointer:** A moving laser distracts cats and tempts or briefly pulls their movement towards it. The cue must be readable and the effect short, fair and escapable.
- **Catnip:** A cloud or effect temporarily changes a cat's behaviour in a funny way. Different effects could alter movement, targeting or ability behaviour.
- More cat-themed tricks can be designed as the boss roster grows.

Each new character has a randomly generated personality. Quirks are not fully revealed at character creation; the player discovers what their cat does when a relevant situation first occurs. Possible quirks include curiosity, skittishness, confidence, greed for shiny objects or fascination with moving targets.

Personality and boss effects must not make the game inaccessible or unfair. Provide clear feedback, keep disruptive effects brief, and preserve meaningful player agency. Options to reduce motion/distraction effects should be considered.

## 9. Player selection, drop-in and pause/menu concept

The game begins with a compact party/character menu:

- Players select their available cats/characters.
- Players confirm their choices with **Done**.
- Selected cats are dropped into the world together.

The pause/menu interaction has a distinctive physical gag and gameplay concept:

- When a player opens the menu, their cat is picked up from the world and appears in the compact character menu.
- The world continues running while the cat is in the menu; other players and world events continue.
- When the player returns, their cat is dropped back into the world.

This is intentionally not a conventional full-game pause. Each player has an independent menu anchored to their own screen corner. Opening a menu safely picks up only that player; the shared world and other players continue. Menu players are not targeted or damaged while absent.

## 10. Individual menus and drop-in/drop-out play

Each player can independently open a compact, unobtrusive personal menu while the shared world continues running for anyone still playing.

- Opening the menu picks that player's cat up out of the world and moves the player into their personal menu.
- Other active players continue exploring and fighting; the game is not globally paused.
- The camera follows and frames only players currently active in the world. If one player remains, it returns to the solo follow camera. If nobody is active, the world may enter a safe idle state.
- Returning from the menu drops the cat back into the shared world.
- A menu player is safe from world damage and cannot be targeted while absent.
- The menu allows a player to change to any class they have personally unlocked and equip any weapon they have personally found/unlocked.
- Menus remain small and unobtrusive so they do not obscure active players' gameplay.

The current menu presents the starter Ginger Tabby with Sword and Shield, followed by a separate **Drop into the world** action. The full cat/class selection roster will grow into this screen as unlocks are implemented. Keyboard Player 1 uses Escape; keyboard Player 2 uses Backspace. Each controller uses its own Gamepad Menu/Start button (standard button index 9). The primary action button (index 0) and D-pad navigate and confirm that controller's own menu. The menus occupy distinct screen corners, and the player's hearts HUD stays anchored to that corner while active. Show a discreet prompt in each unused player corner: any button on an unassigned controller joins, while keyboard players can press 2 or 3 to claim the next free layout. Hide each prompt as its slot is filled.

## 11. Shared worlds and personal progression

A multiplayer session takes place in a persistent world established by the player who started it (the **world host/owner**).

### World progression

The host's world is the source of truth for that world's shared state, including its generated/selected world layout, discovered regions, world events, defeated bosses, rescued cats and recovered jar fragments. The world should have a stable world ID and be saved independently of any one character.

### Personal progression

Each player also has an individual profile/save that travels with them between worlds. It tracks their own cats, discovered/unlocked classes, weapons/equipment, achievements and personal unlock progress.

When a guest joins another player's world:
- They participate in the host's shared adventure and can help advance that world.
- Eligible progress and unlock credit is also recorded against their own personal profile.
- Their personal unlocks remain available when they later return to their own world or join another host.
- Their own world is not overwritten by the host's shared state.

Rewards should reflect meaningful participation/contribution where appropriate, rather than automatically granting every reward to someone who briefly joins. Exact contribution rules and how unique rescued cats are represented across different worlds remain to be designed.

## 12. Lives, hearts and difficulty

Each player character starts an adventure with **nine hearts/lives**. The heart display should be clear and visible in the player's personal HUD. The exact relationship between damage, losing a heart and recovery/checkpoints is to be tuned in playtesting.

Each player chooses their own difficulty in their personal menu. Difficulty belongs to the player, not the host world, so players in the same party can have different consequences.

### Easy mode

- When the player loses all nine hearts, their cat is placed in a **10-second timeout** in their menu.
- After the timeout, the player can drop the cat back into the world.
- The exact number of hearts restored on return is a balance decision to test.

### Hard mode

- When the player loses all nine hearts, that cat permanently dies.
- Leave a small grave in the world bearing the cat's name as a memorial.
- The grave is a persistent, respectful record of the character's adventure.
- The handling of that character's equipment and any unlocked content on death must be decided before implementation.

Other difficulty settings (including a possible middle/standard mode) and assist options remain open. Difficulty should affect the consequence of losing all hearts, and may later tune enemy pressure, but should not prevent players with different settings from adventuring together.

## 13. Multiplayer

- Target one to four local players.
- **Landscape is the primary orientation** on phones and tablets, matching the wide-screen presentation on PCs and TVs. Design touch controls for landscape: movement on the left, action buttons on the right, with HUD information kept around the edges.
- If a phone opens the game in portrait, show a clear rotate-device prompt. Request a landscape screen orientation lock where supported, but never depend on it because browser/device support varies.
- Keep the layout responsive for desktop and tablet screens; landscape-first does not mean desktop-only.
- Local same-device co-op with multiple gamepads is the first multiplayer milestone.
- Solo play remains fully supported.
- Multiple gamepads should be supported where exposed by the browser, including common 8BitDo controllers.
- Touch should support solo play first; multiple phones joining one session is a later milestone.
- Explore a shareable **world invite** (QR code and/or copyable invitation data) so guests can join the host's persistent world from another device.
- Player input must be independently assigned to each player.
- Shared world state, player positions, class abilities, camera framing and cohesion bonuses must work across the party.

Online multiplayer is not part of the first playable prototype. Keep player commands and serialisable game state cleanly separated so a network layer can be added later.

### Server-light online world invitations (proposed)

The preferred direction to investigate is browser-to-browser **WebRTC data channels**, with the world host acting as the authority for the shared world simulation and save. This could avoid a conventional game server that runs the simulation or stores world saves.

A WebRTC connection still needs signalling: the browsers must exchange connection details before they can connect. A short human-readable join code normally requires a small rendezvous/signalling service, so a code by itself cannot make a serverless connection happen.

A no-matchmaking-server first experiment could use a manual exchange:
1. The host creates a session invitation containing WebRTC offer data, presented as a QR code and copyable text.
2. The guest scans/pastes the invitation and creates a response containing the answer data.
3. The guest shows or sends the response QR/text back to the host.
4. The host scans/pastes the response and the browsers attempt a direct peer connection.
5. After connection, game state and player inputs travel over the peer data channel; the host remains authoritative for the shared world.

This exchange is less convenient than a short join code, especially when players are remote, but avoids operating a signalling service for an early experiment. QR codes are convenient in person; copy/paste or sharing the invitation text can support remote exchange.

WebRTC may use STUN to discover viable network paths. Some network combinations cannot connect directly and require a TURN relay; a relay does carry traffic and must be hosted or provided by a service. Free public STUN services are not a guaranteed production solution. Do not promise that every player can connect without infrastructure.

For up to three players, a host-and-guests topology (each guest connects to the host) is a reasonable first design to prototype. The host's world save remains local to the host; guests retain their own personal profiles locally. Connection recovery, host disconnection, save integrity, consent/privacy and abuse protections need design before release. Online play remains optional and must not compromise solo or local play.

## 14. World and exploration

The game world is a **fixed, authored cylindrical atlas**, not an endless procedural landscape. It is currently 163,840 × 81,920 world units, represented as 2,560 × 1,280 tiles at 64 world units per tile. 320 sectors span east-west and 160 sectors span north-south; each sector is 8 × 8 tiles (512 × 512 world units).

Longitude wraps continuously: travelling east or west eventually returns to the same location. Latitude is bounded by the north and south polar edges. Player movement, enemy pursuit, camera framing and collision account for the horizontal seam. The world is represented as an equirectangular map for simple 2D rendering, rather than a physically accurate 3D globe.

Permanent geography is authored in `world-map.js` as normalised continent, mountain, desert, forest and river shapes. Latitude establishes broad climate bands: polar ice, tundra, temperate regions and warmer central latitudes. The first atlas is a foundation and will need visual/geographical refinement.

The atlas is divided into streamable sectors. Nearby sectors are loaded from fixed map data; distant sectors are removed from the active sector cache and reconstructed from the same authored data when revisited. Geography is stable regardless of load/unload cycles. Content encounters (enemy spawns, jar fragments and rescued cats) use authored coordinates and stable IDs rather than random chunk placement. During v0.10.0 exploration testing, players can traverse every terrain type, including oceans, rivers and mountains. Enemies remain blocked by water and mountain obstacles; their lightweight local steering tries alternate directions around obstacles and places them into a timed idle state when no nearby step is available. This is a temporary testing rule, not the final traversal design.

The lower-right minimap shows the whole atlas, explored sectors, the starting-area marker and active party positions. It uses a coarse cached raster so the much larger world does not create excessive startup or per-frame work; zoom controls remain future work. A live coordinate readout reports world-unit coordinates (X000000–X163839, Y000000–Y081919) and sector coordinates (Q000-000–Q319-159). F4 toggles sector boundaries and labels in the playfield to help with collaborative map editing.

The atlas starting area is currently a safe meadow at X81920, Y40960 near the map centre. Existing player profiles and unlocks are preserved when migrating from the old endless world, but old procedural-world coordinates are not reused. Future work includes more detailed hand-authored geography, proper river/coast connections, region-specific terrain art, villages, dungeons, landmarks and campaign placement.

## 15. Core gameplay loop

1. Select a cat and class from the currently unlocked roster.
2. Drop into the world at a suitable starting location.
3. Explore as a solo cat or party.
4. Encounter corrupted animals, characters, secrets and missions.
5. Automatically fight while moving, choosing attack modes and using abilities.
6. Rescue cats and unlock new cat types; discover and unlock classes.
7. Recover jar fragments, defeat bosses and open new regions.
8. Grow stronger and progress towards repairing the jar and recapturing the evil.

## Controller menu navigation and exit

Player 1's personal menu includes an Exit Game option. It attempts to close the browser window, but browser security may prevent a page from closing a tab opened directly by the user; the interface explains that the browser close control may be needed. All controller menus support D-pad and left analogue-stick vertical navigation. The focused menu item must have a strong, unmistakable cyan/teal visual highlight that is distinct from gold selection borders and accents. Three simultaneous controllers have been confirmed working on a desktop PC by the family.

## 16. First playable slice: placeholder-first foundation

The first implementation is a **mechanics prototype**, not an art-production milestone. Use simple coloured geometry and debug visuals until movement, collision, camera behaviour and the combat loop feel right. Do not spend time commissioning or polishing character/environment art yet.

- A browser game shell that runs as a static site and can be launched through Steam Big Picture. The first implementation uses browser Canvas with no external runtime dependencies; Phaser remains an option to evaluate later.
- One player represented by a pink square/rounded rectangle, standing in for the ginger tabby. Add a small directional marker so facing and movement are easy to read.
- Trees, rocks and other solid obstacles represented by simple green or neutral-coloured blocks with clearly defined collision bounds.
- A flat grass-coloured ground, optionally with a subtle grid or tile pattern to help judge movement.
- Enemies represented by contrasting red blocks; items, interactables and objectives use distinct simple shapes/colours.
- An endless placeholder landscape generated in chunks around the camera, with a safe opening area, procedural obstacles and enemy spawn points. Keep generation ahead of the party so movement can continue beyond the screen without hitting an arena boundary.
- Smooth eight-direction movement, collision and a solo following camera.
- Gamepad input with independent player assignment, plus keyboard support for solo testing.
- A simple enemy and one automatic Sword and Shield attack, visualised with basic shapes, hit flashes and range/cooldown indicators.
- A first pass at the two-button attack/ability interaction.
- A lightweight controller join/diagnostics view so controller detection and assignment can be tested before adding more players.
- A starter character menu with Play / Return behaviour, independent player pick-up, a keyboard Player 2 test mapping (IJKL/U), and slow enemy wandering when no player is nearby.

First make one controller feel good. Then add a second player and validate the co-op centroid camera, zoom limit, player tether and cohesion feedback. Expand to three players after the two-player experience is stable. Add complex menus, progression and save systems later.

The first slice is successful when a player can join, move naturally around obstacles in a world that continues generating beyond the screen, understand collision and camera response, and see a basic automatic attack work reliably. The game should aim to sustain 60 FPS on the target desktop setup; record frame-time performance during testing. The placeholder visuals must make positions, facing, collision and attack ranges obvious; visual beauty is not a success criterion at this stage.

## 17. Technical direction

Current implementation: vanilla JavaScript and browser Canvas with browser-native APIs, hosted as static files on GitHub Pages. The playable world is generated in deterministic chunks from a persistent local world seed; discovered chunk coordinates and defeated enemy spawn IDs are stored in a versioned browser-local world save. Player profiles are stored separately by local player slot. Phaser 3 remains an option to evaluate if its scene, animation or asset-management features become valuable; do not add it without a concrete benefit. The first target is desktop browser play with local gamepads; keep input adapters platform-neutral for later touch and remote play.

Keep the simulation independent from how things are drawn. A cat should be a player entity with position, movement, collision and combat state; the placeholder renderer should simply draw that entity as a pink block. Later, a sprite renderer can draw an animated cat from the same state without changing the movement or combat rules.

Keep clear boundaries between:
- rendering, scenes, world and camera;
- world simulation and game rules;
- placeholder/debug rendering and future sprite/animation rendering;
- player input adapters (keyboard, gamepad, future touch/network);
- player, cat personality and class data;
- enemy AI, automatic targeting and attacks;
- party/co-op systems (camera framing, separation tether and cohesion bonuses);
- menus and player lifecycle (selected, active in world, independently in menu, timeout, dead);
- world-session ownership and persistent shared-world state;
- individual player profiles and portable unlock progression;
- hearts/lives, per-player difficulty and character-death consequences;
- save/load and serialisation.

Expose useful prototype values such as movement speed, acceleration, collision size, camera smoothing, zoom limits, tether distance, attack range and cooldown as easy-to-tune configuration values rather than burying them in rendering code. Add simple on-screen diagnostics for position, velocity, active controllers and relevant collision/attack state where helpful.

### Performance, display and graphics preferences

- Target a stable **60 frames per second** on the intended desktop PC and Steam Deck browser setups. Treat this as a measured performance goal, not a guarantee for every device; measure performance on each target and provide a graceful lower-load option if a device cannot sustain it.
- Keep simulation timing predictable (prefer a fixed or otherwise stable update step) and separate game-state updates from rendering where appropriate. Avoid unnecessary per-frame allocations and expensive visual effects.
- Use the full available game viewport and adapt the camera/world view to the current window size and aspect ratio. Do not stretch the game world or sprites to fill the screen; preserve proportions and keep important HUD elements inside safe screen margins.
- Support browser full-screen presentation when requested by the player, while respecting browser user-gesture requirements and providing a clear way to exit.
- Keep pixel-art rendering crisp. Prefer integer scaling when practical; when the available screen dimensions require fractional scaling, preserve aspect ratio and avoid smoothing/blurring pixel textures where possible. Camera zoom and co-op framing must work with this scaling approach.
- Provide graphics preferences rather than assuming every player wants the same visual quality. Start with simple **Performance** and **Quality** presets, then offer individual toggles where useful.
- Candidate options include particles/effect density, shadows, screen shake, extra lighting/glow and other decorative effects. Core gameplay cues must remain visible at every setting.
- Include a reduced-motion option and ensure visual settings do not change gameplay balance or hide critical information. Save preferences locally per browser/profile where appropriate.

Use versioned browser storage for local world and player-profile saves. The first implementation persists the world seed, discovered chunks, defeated enemy spawns, player positions, hearts and starter selection; expand coverage as progression systems are added. Keep dependencies free/open-source, document their licences and avoid paid services. Confirm the Phaser version and dependency/licence details when implementation begins.

## 18. Accessibility and usability

- Large touch targets and clear feedback.
- Readable text and simple menus.
- Avoid relying on colour alone.
- Smooth camera movement and configurable visual intensity where practical.
- Target 60 FPS on the desktop setup, use the full viewport without distorting the world, and provide performance/quality graphics preferences plus reduced-motion controls.
- Personality and boss disruptions should be brief, telegraphed and recoverable.
- Support solo play and do not require a second player to progress.
- Test the intended Steam Big Picture/SteamOS + browser launch path on Steam Deck and desktop PC. On Deck, test the built-in controls and a USB-connected Xbox controller; also test external controllers such as 8BitDo. Verify controller detection, button/axis mapping, player assignment, focus and reconnection in the actual browser/Steam Input setup.

## 19. Save system

Local saves should preserve unlocked cat types, classes, character identities/personality seeds, progress, recovered jar fragments and relevant world state. Use a versioned serialisable format. Online/cloud saves are out of scope until online play is designed.

## 20. Art, audio and licensing

- **Prototype phase:** use simple coloured shapes, blocks, flat colours and debug overlays. Placeholder colours are functional labels, not final character or world designs.
- Keep placeholder drawing code separate from simulation and entity data so final art can replace it without rewriting mechanics.
- **Polish phase:** after the core movement, collision, camera and combat interactions have been tested and agreed as fun, create the original pixel-art characters, environments, enemies, bosses, animations and interface artwork.
- The final visual direction is a colourful pixel-art style with a slightly angled three-quarter top-down perspective that keeps cat faces visible. Cats should have expressive eyes, ears, muzzles and tails; Murder Mode's fully dilated pupils remain a visual concept whose gameplay role is undecided.
- Record third-party assets and licences in ASSET_CREDITS.md.
- Use free/open-source tools and dependencies.
- No formal repository licence has been selected.

## 21. Hardware and browser test matrix

The first real-world validation targets are:

- **Steam Deck built-in controls:** launch the browser game from the Steam interface and verify the integrated controls are detected and mapped correctly.
- **Steam Deck + USB Xbox controller:** connect an Xbox controller by USB and verify it can join as a separate player without stealing or duplicating the Deck's built-in input.
- **Desktop PC + controllers:** test Steam Big Picture with up to four controllers, including 8BitDo where available.

For each setup, record browser/version, SteamOS or desktop OS mode, controller connection type, reported Gamepad API mapping, player assignment, input latency/consistency, full-screen behaviour and measured frame rate. Steam Input may transform or remap controller input before the browser receives it, so validate the actual browser-exposed gamepad rather than assuming a particular physical button layout. Controller diagnostics should make connected devices, indices, mappings, axes and button activity visible.

## 22. Open design questions

- Final game title, world name, evil's identity and lore.
- Exact camera angle, sprite orientation and how much of each cat's face is visible during movement.
- Whether Murder Mode becomes a gameplay state, personality quirk or class ability, and what triggers/effects it has.
- Exact cat roster, passive bonuses and rescue structure.
- Which of the 20 classes make the first release and their unlock conditions.
- Precise two-button interaction model.
- How attack targeting and automatic attacks prioritise enemies.
- Co-op cohesion radius, scaling and bonus types.
- Maximum camera zoom-out and player separation distance.
- Final touch controls and the full cat/class/loadout menu layout.
- How inactive menu players are protected while the world continues.
- Whether party members can be temporarily picked up during boss fights and how safety works.
- How personality quirks are generated, revealed and configured.
- How nine hearts map to damage, healing and checkpoints.
- Whether Standard/Normal difficulty sits between Easy and Hard.
- What Easy timeout restores after ten seconds.
- What happens to equipment and character-specific unlocks after Hard-mode permadeath.
- Rules for contribution-based unlock credit in a guest's host world.
- First region, enemy, NPC, boss and jar fragment.
- New Game+ variations and persistent progression.

## 23. Scope discipline

Do not build all 20 classes, the full world, online multiplayer or complex progression before testing movement and the basic auto-attack loop. Build the small core first, then add co-op camera and proximity mechanics early enough to validate the game's defining social experience.


### Independent player corner menus (v0.4.0)

Each player owns an independent menu anchored to a distinct screen corner. Opening a menu picks up only that player's cat; the shared world continues for the remaining players. Controller players use their own Gamepad menu/Start button (standard button index 9) to open/close their menu and the primary action button (index 0) to navigate/confirm. Keyboard Player 1 uses Escape, WASD/arrows and Space; keyboard Player 2 uses Backspace, IJKL and U. The menu presents the currently available Ginger Tabby / Sword & Shield starter choice and a separate drop-in action. When selected, the cat visibly drops into the world from that menu's corner. Each player's hearts HUD remains anchored to their joining corner while active.


### Persistent saves and mobile touch controls (v0.5.0)

The first persistence layer uses two versioned browser-local records: a world save and separate player profiles. The world record stores a stable world ID, generation seed, discovered chunk coordinates and defeated enemy spawn IDs. This ensures generated terrain remains reproducible and killed enemies remain defeated after a reload. Player profiles are keyed by local player slot and store last position, hearts, starter character/class identifiers and personal difficulty. This is a local foundation only; cloud sync and cross-device profile portability are later work. Browser site-data deletion can remove local saves.

Touchscreen play is an optional local player input source. The player joins explicitly from the welcome screen, then uses a left-side virtual joystick, a right-side Paw Power button and a personal menu button. Controls appear only while that touchscreen player is active, and a portrait hint recommends landscape orientation. Touch and gamepad/keyboard players can coexist on one device where the browser supports simultaneous pointer and controller input.


## 17. First playable rescue and discovery loop (v0.6.0)

The first progression slice adds deterministic collectible and rescue encounters to generated chunks. Golden jar fragments and stranded cats are represented by lightweight placeholder geometry and are automatically collected/rescued when an active player walks close. Each chunk uses stable IDs, and the world save records collected fragment IDs, rescued-cat IDs and the total fragment count so they do not respawn after reload.

Rescuing a cat unlocks its type in the personal profiles of the active local party. The first playable cat roster is Ginger Tabby (starter), Tuxedo, Calico, Black Cat and Siamese. The player menu cycles through personally unlocked cats; the selected type currently changes placeholder colour only.

Jar fragments provide the first class unlock path: Sword & Shield is the starter, Ranger unlocks at three fragments, and Mage at six. Unlocks are recorded per player profile. Sword & Shield is a balanced close-range class, Ranger has longer auto-attack reach and a wider/less damaging Paw Power burst, and Mage attacks more slowly but deals greater damage. These are deliberately provisional balance values.

Corrupted animals now include possessed rabbits, foxes and boars. Their first-pass differences are speed, health and collision size, with distinct placeholder silhouettes. This is a mechanics foundation; final art, deeper AI, enemy attacks and region-specific encounters remain future work.


### Pack Bond first implementation (v0.6.0)

When two or more active party members are within 220 world units of an ally, each gains a proximity-scaled Pack Bond. At maximum closeness it grants up to 10% additional attack/ability damage and up to 10% faster attack and ability recovery. A subtle ring around the cat and a PACK BOND HUD label provide feedback. The effect fades smoothly with distance and never slows, weakens or otherwise penalises separated players. Combined abilities and additional proximity effects remain future work.


### Late-join guidance (v0.6.1)

The active game displays a subtle join prompt in each unused player corner. It gives a short reminder that an unassigned controller can join with any button, or a keyboard player can press 2 or 3. Each prompt disappears as soon as that player slot is filled, keeping occupied corners clear.


### Smooth co-op tether (v0.6.2)

The first implementation uses a smoothstep slowdown based on the player's distance from the average position of the other active party members. Outward movement begins slowing at 420 world units and reaches zero at 620. The tether only reduces the part of movement directed away from the party; movement back towards allies remains unrestricted. These distances are initial tuning values and should be adjusted after playing together.


### Safe party spawning and HUD presentation (v0.8.0)

When a player joins or returns from their personal menu, place them near the active party but not directly on another cat. Search the locally generated terrain for a spawn point clear of solid obstacles and nearby enemies, and maintain a small minimum gap from all active players. A returning solo player may use their saved position if it is still clear. When the first active player drops into the world, snap the camera to that spawn position rather than animating the camera across a long distance. The drop-in visual should finish exactly where the player entity is placed.

During gameplay, keep the upper-left wordmark hidden and move technical status/actions such as FPS and save state to the lower-right. Keep the current build identifier centred along the bottom edge above any lower-screen shading. Avoid a directional arrow/triangle over the cat placeholder; the character artwork itself should communicate facing once proper sprites are introduced.


## 24. Seeded environmental detail and motion

The fixed atlas uses a persistent per-world seed for repeatable natural decoration. Grassland and meadow tiles derive their grass-tuft positions, sizes, sway phases and occasional wildflowers from the world seed plus tile coordinates. Sectors can therefore unload and rebuild without changing the placement of their details. The seed is stored in the world save; older saves receive a seed on first load and retain it on the next save.

Field details use a subtle travelling breeze rather than moving in unison. Ocean and river tiles receive looping animated highlights to suggest water movement. These effects are decorative only: they do not change terrain classification, collision, encounters, navigation or save progression. The first implementation is drawn procedurally with the existing Canvas renderer and adds no external assets or dependencies.

Future seeded decoration can extend to trees, rocks, reeds, shoreline plants and region-specific landmarks. Static placement should remain deterministic, while animation remains a lightweight presentation effect. Performance and reduced-motion options should be considered as the visual layer grows.


## 24. Local-only development focus

The current project phase is focused on solo and local same-device co-op for desktop/TV play, using up to four controllers and keyboard support where useful. Mobile and online play are deliberately out of scope for near-term development. Existing touch scaffolding may remain in the code, but it should not drive design or implementation priorities until the family chooses to revisit those platforms.

## 25. Seeded regions and environmental dressing

Each world has a persistent unique seed. Region-scale noise derived from that seed creates gradual shifts in ground tint, vegetation density and environmental character. The existing authored geography (forest, meadow, grassland, desert, tundra, mountains and water) remains the broad guide; seeded regional variation adds local identity without abruptly changing the underlying biome.

Environmental decoration is deterministic from the world seed and tile coordinates. Grassland now uses reusable static textured ground rather than animated individual blades. Seeded trees, bushes, rocks, river reeds and winding footpaths provide additional environmental detail. Decorative assets are visual-only and do not block movement or alter combat.

Paths are intended to feel like natural foot trails rather than a rigid road grid. Their placement, vegetation and palette transition gradually across the world. Future regional dressing can add settlements, fences, fields, ruins, bridges and culturally distinct landmarks, with each region using a coherent visual vocabulary.

## 26. Personal menu idle fade

A player whose cat is safely in their personal menu sees that menu fade away after 10 seconds without interaction. Their cat remains out of the world and safe. The player's own controller or keyboard menu input restores the panel; the first input used to wake a faded menu should not accidentally activate a menu choice or drop the cat into the world. Other players continue uninterrupted.


## 27. Main menu and deliberate game start

The game opens on a navigable title screen rather than joining a player immediately when any controller button is pressed. The initial options are **Start Adventure**, **Settings & Controls**, and **Exit Game**. Keyboard navigation uses Up/Down (or W/S) and Enter/Space. The first controller button press claims that controller for title-screen navigation only; D-pad or left analogue stick moves focus and the primary button confirms. The controller must explicitly select Start Adventure.

Starting the adventure creates Player 1 and opens the existing personal cat/class selection menu. The player must then explicitly choose **Drop into the world**. Additional controllers can join after the adventure has started. Settings currently exposes fullscreen and controller diagnostics, with further gameplay and accessibility settings to be added as they become meaningful.


## UI visual language (v0.18.0)

- Use a compact pixel-console style: square corners, crisp borders, monospaced type and stepped shadows.
- Keep the palette consistent: deep teal/blue-green surfaces, cream text, muted green secondary text, warm gold for primary actions and small accents, coral for warnings or active debug states.
- Use cyan/mint as the interaction and selection colour. A selected menu item must not gain a gold outline or glow that competes with the gold panel/action trim.
- God mode is a reversible toggle, available from the HUD button, keyboard G and controller Select/Back. The HUD label and pressed state must always reflect the current mode.


## Four-player screen layout and map (v0.19.0)

Four local players occupy the four screen corners. The world map is fully revealed and sits at the top centre, with HUD controls centred beneath it. The fourth keyboard layout uses the numeric keypad.
\n\n## 28. Four-button action combat (v0.20.0)\n\nThe controller face buttons now provide distinct, easy-to-learn actions while automatic class attacks continue in the background. **A** performs a short visual jump. **B** targets the nearest nearby enemy and delivers a high-damage focused strike to one target. **Y** performs a wider Mob Burst that can hit multiple enemies for modest damage. **X** activates a more powerful class-specific special: Sword & Shield uses Pawquake, Ranger fires a three-target volley, and Mage releases an Arcane Nova. Each action is edge-triggered; mob and special actions have cooldowns. These first-pass values and visuals are intended for family playtesting and balance feedback.\n\nWild enemy encounters are generated deterministically when land sectors are first loaded. Their stable IDs are saved on defeat, preserving the exploration reward loop across revisits. The controller Select/Back button is reserved for god mode so Y can remain a combat action; keyboard G and the clickable HUD toggle are unchanged.\n
 
## 29. Save menu, proximity combat and exploration toggles (v0.21.0)

The title screen presents only Continue, New Game and Exit Game. Continue is visible only when a character profile has a valid saved position and resumes that character directly in the world. New Game clears local world and player-profile saves before reloading into a fresh test world. God mode is toggled by controller right bumper (Gamepad button 5); 5× exploration speed is toggled by right trigger (button 7). Keyboard G remains a god-mode toggle and keyboard B remains a hold-to-speed shortcut.

Enemies wander until a player comes within 256 world units, then pursue. A pursuing enemy disengages once its target is more than 512 units away, returning to wandering behaviour. Combat action buttons select persistent automatic modes: B focuses one target, Y repeatedly uses the lower-damage area attack, and X repeatedly uses the class special when its cooldown and targets permit. Pressing the active mode again returns to the default class auto-attack. A remains a one-shot jump. The selected mode is shown by a small icon beneath the player's colour-matched health bar; player names are hidden above characters.

The world map remains the only centred top HUD element. Fragment/rescue counts and active exploration-mode status are grouped at the bottom centre; health bars remain attached to characters.


## 30. Pause pull-back and persistent player corner HUD (v0.22.0)

The player health bar and combat-mode marker remain directly above the character sprite, with a little more vertical separation so both read clearly. Each active player also has a compact status card in their assigned screen corner showing player identity, current hearts and selected combat mode. The corner cards complement rather than replace the above-character indicators.

When a player presses their Pause/Menu control, their cat is animated from its current world position towards their assigned screen corner over a short transition. The personal menu appears when the cat reaches the corner. Other active players remain controllable and the world continues while this happens. The transition applies to controller Start/Pause, keyboard menu shortcuts and the touchscreen Menu control. Selecting Drop back into the world retains the existing corner drop-in animation.


## 31. Render-loop regression fix (v0.22.1)

The player render pass now retains a single active-player list for the later drop-in animation and empty-party overlay checks. This prevents a missing-variable runtime exception from terminating the animation frame loop after drawing the corner HUD. No gameplay or control mappings changed.

## 32. Pawhaven Isle and the archipelago campaign (world-design agreement, 2026-12-15)

### World scale and geography

Retain the existing fixed cylindrical atlas dimensions as the scale reference: **163,840 × 81,920 world units**, with 320 × 160 sectors of 512 × 512 world units, east-west wraparound and bounded north/south polar edges. Do not enlarge the atlas to accommodate the archipelago. Rework the authored geography within the existing footprint so it reads as substantial islands separated by navigable ocean, rather than one or more continuous continents.

Pawhaven Isle is the first playable home island and is centred around the existing starting coordinate **X81920, Y40960**. Preserve that starting coordinate during the first geography redesign. Its initial planning envelope is approximately 30,000 × 25,000 world units, with an irregular coastline and multiple connected sub-regions. This envelope is a design estimate, not a final polygon or collision boundary. Final shorelines must be checked against the current sector/tile scale and player movement.

### Pawhaven Isle: proposed areas

Pawhaven should feel like a complete small adventure region, not a tutorial corridor. Its proposed areas are:

- **Whiskerwick Village:** the central home hub, close to the starting coordinate. It contains the village square, general store, blacksmith, tailor, cat sanctuary, adventurers' guild, workshop, tavern, player-home area and harbour services. Buildings and services are introduced gradually.
- **Sunwhisker Meadows:** open fields, farms, footpaths, gentle hills, friendly wildlife and the first possessed animals. This is the safest broad exploration area.
- **Mushroomwood:** dense woodland, clearings, giant mushrooms, hidden paths and woodland wildlife. It contains the first small dungeon, provisionally named **Hollowroot Burrow**.
- **Pawprint Coast:** beaches, fishing spots, tide pools, cliffs and small coves. It provides access to the harbour and ship story.
- **Northwatch Hills:** higher ground, rocky paths, caves and viewpoints. These introduce elevation and more challenging encounters without requiring flight.
- **The Old Lighthouse:** a prominent coastal landmark. It provides clues about the wider archipelago, old sea routes and the island's abandoned vessel.
- **The Shipwreck Cove:** a sheltered, initially inaccessible or easily overlooked cove containing the damaged vessel that becomes the party's permanent ship. Its exact position is to be chosen when the coastline is authored; it should be discoverable through exploration rather than simply appearing in the village.

Suggested planning anchors, all provisional and relative to the existing atlas, are: village near X81920/Y40960; Mushroomwood west/north-west of the village; Sunwhisker Meadows east and south-east; Northwatch Hills to the north; Pawprint Coast along the southern/eastern shore; and the lighthouse on an exposed headland. These are layout guidance only, not committed feature coordinates.

### First adventure and unlock sequence

The first campaign slice should tell a complete local story and culminate in the first voyage:

1. Begin in or just outside Whiskerwick Village, retaining the current world start coordinate.
2. Meet a small cast of villagers and learn that strange corruption is affecting local wildlife.
3. Explore Sunwhisker Meadows and Mushroomwood, learn the basic combat and rescue loop, and find clues to the ancient jar.
4. Discover Hollowroot Burrow, defeat its guardian and recover an early jar fragment or other key story clue.
5. Rescue the first stranded cats; rescued characters should become visible residents of the world and contribute to the village's growth.
6. Follow clues from the Old Lighthouse to discover Shipwreck Cove and the damaged vessel.
7. Complete a repair quest using materials and help gathered around Pawhaven. Recruit an initial navigator/shipwright from the island.
8. Launch the restored ship from Whiskerwick harbour, opening access to the first neighbouring island group.

The ocean beyond Pawhaven is a genuine progression boundary at the start. The player can see distant land and landmarks, but cannot reach other islands until the sailing vessel is restored. Do not use arbitrary character-level gates on ordinary island exploration; progression gates should be tied to transport capability, story events, keys, mechanisms or special abilities.

### The persistent ship and travel

The party owns **one persistent ship** throughout the campaign. Its name is undecided; “The Wandering Paw” is a working suggestion only. It is found damaged, repaired into a sailing vessel, upgraded over the course of the archipelago adventure, and eventually transformed into an airship. It remains recognisably the same vessel through every stage.

Sailing is active gameplay in the shared world, not a destination-selection teleport. The initial sailing model should be approachable: direct steering, manageable acceleration/momentum, readable wind and wave feedback, and accessible co-op controls. Voyages can contain discoveries, shipwrecks, floating treasure, sea creatures, storms and coastal approaches. Avoid turning sailing into a complex simulation.

The ship should be usable by one player and offer optional cooperative activities for additional players, such as steering, lookout, sail handling and defending the vessel. Roles are flexible and can be swapped; no player should be locked out of meaningful participation.

The eventual airship upgrade adds flight as a second travel mode without removing sailing. It is unlocked through the main story and ancient civilisation technology (a sky-engine and its components/power source). Flight opens otherwise inaccessible mountain peaks, floating islands and sky destinations.

### Whiskerwick's growth

Whiskerwick is a persistent, growing home hub, not a static menu. Helping the island, completing quests and rescuing cats gradually brings new residents, buildings, services, decorations and activity. Rescued cats should appear as inhabitants where appropriate, not only as roster unlock icons. The harbour visibly develops alongside the ship.

Village growth should be staged and authored so changes are legible and persistent. Avoid a large simulation of every villager; lightweight schedules, idle behaviours and visible population changes are sufficient for the first implementation. The village should remain useful and welcoming throughout the campaign, even after the ship and airship unlock.

### Wider archipelago structure

The existing atlas footprint will contain Pawhaven and the later island groups. The proposed island roster remains a working world-building plan: Golden Sands (desert and ancient ruins), Gloomwater (swamp and haunted woodland), Emberclaw (volcanic highlands), Frostpaw (snowy forests and frozen lakes), the Forgotten Isle (ruined civilisation) and later sky destinations such as Cloudpaw Isles. Each island can contain several connected zones and story-gated special locations.

### Implementation principles

- Keep the atlas dimensions and sector streaming architecture; redesign the authored geography rather than replacing the world system.
- Keep land/sea access rules explicit so walking, sailing and flight are separate traversal capabilities.
- Represent islands, zones, landmarks, settlements, special entrances and ship routes as authored world data with stable IDs.
- Persist ship state/upgrades, village development, discovered landmarks, opened entrances, rescued residents and story milestones in the shared world save.
- Keep personal character unlocks and equipment in player profiles, consistent with the existing save model.
- Stream nearby world sectors and relevant vehicle/interior content only; do not load the entire archipelago or ship interiors continuously.
- Treat all Pawhaven names, provisional landmark names and planning coordinates as editable creative decisions until the island layout is reviewed visually.
- Build the first playable slice on Pawhaven before attempting the full archipelago, active sailing, ship upgrades or airship flight.



## 33. Authored Pawhaven geography (v0.23.0)

The fixed atlas now uses a first authored archipelago geography pass while retaining its existing **163,840 × 81,920** world dimensions, 320 × 160 sector grid, east-west wraparound and north/south bounds. The former continuous polar ice shelves have been replaced with separate northern and southern ice-island chains. The existing major landmasses remain separated island groups so the world scale and broad distribution of authored content are preserved.

Pawhaven Isle is the central starting island, centred around the unchanged **X81920, Y40960** starting coordinate. Its irregular coastline is refined to a more detailed island silhouette with an approximately 30,000 × 25,000-unit footprint. A compact Mushroomwood forest patch and a small Northwatch rocky ridge establish its first environmental identities. A small offshore Gullrock Islet is authored just east of Pawhaven.

Authored Pawhaven zones now have stable IDs and display names: Whiskerwick Village, Mushroomwood, Northwatch Hills, Sunwhisker Meadows, Lighthouse Headland and Pawprint Coast. Entering a named zone displays a short location toast. Island metadata identifies the major island groups and their intended future access type; these access labels are descriptive data only and do not yet enforce sailing or flight restrictions.

Landmark coordinates are authored for Whiskerwick Village, Hollowroot Burrow, Northwatch Lookout, the Old Lighthouse, Shipwreck Cove and Gullrock Islet. The village and lighthouse appear as small markers on the existing full-world minimap. The dungeon, shipwreck and islet remain unmarked/hidden at this stage. These are location data only: no building interiors, dungeon gameplay, shipwreck interaction, sailing or village growth have been implemented yet.

The world save identity advances to `catico-atlas-v4`. Existing v1/v2/v3 fixed-atlas saves remain recognised, preserving collected fragments, rescued cats and defeated enemy IDs. Existing player profile positions are retained where the new geography still provides walkable land; a saved position now in ocean, river or impassable mountain terrain safely falls back to the Pawhaven starting point without losing the character's unlocks. No atlas dimensions or sector sizes change.


## 34. Fractured island coastlines (v0.24.0)

The archipelago should read as a geologically fractured world rather than a collection of rounded blobs. Authored island outlines are refined into angular fault-cut silhouettes with short irregular facets, projecting headlands, notches and broken-looking edges. The established island footprints and positions remain the foundation; the starting coordinate, named Pawhaven zones, landmarks and encounter coordinates are retained.

Coast terrain uses a target mix of approximately 50% sandy beach shoreline, with the remainder split between steep cliff sections and exposed rocky shore. Beach sections use warm pale sand; cliffs and rocky edges use darker, cooler stone colours. This is a visual geography treatment for now: cliff sections do not yet create separate traversal rules or fall hazards.


## 35. Pixel-noise ground surfaces (v0.25.0)

Generated footpaths are removed from the world for now. Natural ground surfaces should provide the visual detail instead. Grass and meadows use clustered green pixel noise; forests use deeper greens; beaches and deserts use warm sand grains; cliffs, rocky shores and mountains use angular stone palettes; tundra, ice and snow use cool pale palettes. Textures are generated deterministically per loaded tile from world coordinates and a stable seed, so unloading and revisiting an area reproduces the same appearance. Texture canvases are small and generated only as sectors load. Keep the pixel detail readable at normal gameplay zoom and avoid excessive visual noise that competes with characters and enemies.

## 35. Vegetation depth and walk-behind rendering

Trees and bushes use their ground-level base as a depth anchor. When a cat is positioned on the far side of the vegetation, the plant is drawn over the character; when the cat moves below the base, the character remains in front. This is a visual layering rule rather than a solid collision boundary, keeping ordinary exploration fluid.
