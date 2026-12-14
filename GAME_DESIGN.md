# Game Design – Our First Game

_Last updated: 2026-12-14_

## 1. High concept

An original top-down, pixel-art fantasy action-adventure RPG for browsers. Players create their own adventurer, explore a connected world, meet characters, complete missions, rescue people, discover secrets and defeat creatures and bosses.

The intended feel is approachable, colourful and adventurous: movement inspired by the clarity and responsiveness of *The Legend of Zelda: A Link Between Worlds*, combined with a more open world to explore.

The game must be enjoyable solo and support up to three players.

## 2. Design pillars

1. **Explore first:** Make the world inviting to wander through, with fields, rivers, paths, forests, settlements, caves and secrets.
2. **Play together:** Design encounters and objectives that are fun with one, two or three players.
3. **Easy to pick up:** A small, consistent set of controls, with context-sensitive interactions.
4. **Meaningful kindness and heroism:** Missions include helping people and rescuing others, not only fighting.
5. **Grow through playtesting:** Get a small playable experience into family hands early; expand based on what is fun.

## 3. Target platforms

- Mobile browsers (portrait and landscape should be considered; gameplay will prioritise landscape).
- Tablet browsers.
- Desktop browsers.

The game should be responsive and performant on ordinary modern devices. GitHub Pages is the intended free hosting and live-testing platform.

## 4. Camera, world and movement

- 2D top-down perspective.
- Pixel-art visual style.
- Smooth, responsive movement with clear collision.
- World built from connected areas/maps rather than attempting one enormous map at the start.
- Initial terrain targets: grass fields, paths, trees, water/river edges and simple obstacles.
- Future environments may include villages, woodland, caves, dungeons and varied regions.
- Water should initially be an environmental boundary or traversal feature; swimming and crossing rules can be designed after the first movement prototype.

## 5. Character creation

Character creation is a core part of the experience. Players choose a name/appearance, race and class before entering the world. The first prototype may use a small selection and simple visual variants.

### Candidate races

These are proposed starting options, to be refined together:

- **Cat:** Agile, curious and nimble. A priority race for the first roster.
- **Human:** Balanced and adaptable.
- **Elf:** Quick and perceptive, with a natural affinity for magic.
- **Dwarf:** Resilient and strong.

Race bonuses are not yet locked. Avoid making race choice a barrier to playing a preferred character.

### Candidate classes

- **Warrior:** Close-range combat and protection.
- **Ranger:** Ranged attacks and exploration.
- **Mage:** Magic and elemental abilities.
- **Healer:** Healing, protection and party support.

Initial class differences should be easy to understand and should not require complex builds or menus.

## 6. Core controls

Keep the initial control scheme intentionally small.

### Primary actions

- **Movement:** Virtual joystick or directional pad on touch; left stick/D-pad on gamepad; keyboard on desktop.
- **Action (A):** Context-sensitive interaction, talking, collecting, confirming and using objects.
- **Ability (B):** Attack or use the character's currently equipped ability.

Context-sensitive actions should reduce the number of buttons needed. For example, the Action button talks when near an NPC and interacts when near an object.

### Input support

- Touch controls.
- Gamepad support through the browser Gamepad API, including common 8BitDo controller layouts.
- Keyboard support.
- Input must be abstracted from gameplay so that future network players can provide the same player commands.

Controller mapping and simultaneous multi-controller behaviour must be tested on actual target devices; browser and operating-system support varies.

## 7. Multiplayer

### Initial target

- One to three players in the same game session.
- The game remains fully playable with one player.
- Local multiplayer is the first multiplayer milestone.
- On desktop, support multiple connected gamepads where the browser exposes them.
- Touch-first mobile play should work for one player initially. Multiple phones joining one session is a future online feature, not assumed to work in the first release.

The first local multiplayer prototype should establish player spawning, separate input ownership, camera behaviour, shared world state and basic cooperative interaction.

### Future online readiness (not implementation)

Keep the architecture ready for a later network layer without building servers, matchmaking or online sessions now.

- Represent players with stable session/player identifiers.
- Keep player input commands separate from simulation and rendering.
- Keep important game state serialisable (players, positions, health, inventory, quest flags and world changes).
- Avoid relying on one global keyboard/controller state for all players.
- Keep game rules and world updates in a clear simulation layer that could later receive remote player commands.
- Do not introduce a paid service or hosted dependency.

These are preparation principles, not a promise of deterministic lockstep or a particular networking protocol.

## 8. Core gameplay loop

1. Create or select an adventurer.
2. Explore the nearby world.
3. Discover a person, place, mystery or threat.
4. Accept or uncover a mission.
5. Complete an objective: help someone, find an item, reach a location, rescue a person or defeat an enemy.
6. Receive a reward, unlock a route or learn something about the world.
7. Continue exploring.

Combat should be readable and forgiving enough for family play. Non-combat objectives should be equally valid ways to make progress.

## 9. First playable slice

The first prototype should be deliberately small and testable:

- A character selection step with at least a Cat option and a small number of classes.
- One compact outdoor area with grass, paths, trees and a river edge.
- Responsive movement and collision.
- Touch, keyboard and one gamepad input path.
- A simple NPC with a short interaction.
- One clear objective, such as finding an item or helping a villager.
- A basic enemy or harmless obstacle only if it does not delay movement and interaction testing.
- A visible way to restart or return to character selection.

The first slice is successful when a family member can open it in a browser, understand the controls, move around, interact with the world and complete a tiny objective without assistance.

Three-player support is a design requirement, but it can follow immediately after the first single-player movement and interaction test. The architecture should accommodate it from the start.

## 10. Technical direction

Provisional recommendation: use **Phaser 3** with JavaScript and browser-native APIs, hosted as static files on GitHub Pages.

Why:
- Designed for 2D browser games.
- Supports pixel-art rendering, scenes, cameras, tilemaps, physics and gamepad-oriented input workflows.
- No game server is required for the initial local game.
- Can be deployed as a static site.

Keep the architecture straightforward and separate:
- rendering/world presentation;
- world simulation and game rules;
- player input adapters (touch, keyboard, gamepad, future network);
- player and character data;
- save/load and serialisation.

Use browser storage for local saves when introduced. Avoid paid services and unnecessary dependencies. Confirm the Phaser version and dependency/licence details when implementation begins.

## 11. Accessibility and usability

- Large touch targets and clear visual feedback.
- Controls should work without precision timing.
- Readable text and simple menus.
- Avoid relying on colour alone to communicate important information.
- Support pausing and resuming.
- Test on small phone screens as well as desktop.

## 12. Save system

Local save support is planned. Save character choices and progress such as inventory, completed missions and world flags using browser storage. The save format should be versioned and serialisable so it can evolve.

Online/cloud saves are out of scope until online multiplayer is designed.

## 13. Art, audio and licensing

- Establish a consistent original pixel-art style.
- Prefer original generated or hand-created assets.
- Record the source and licence of every third-party asset in ASSET_CREDITS.md.
- Use free/open-source tools and dependencies.
- No formal repository licence has been selected.

## 14. Open design questions

These remain intentionally open for family discussion and playtesting:

- The world's name, setting, history and central mystery.
- Character appearance customisation and race/class mechanics.
- Whether the camera follows one player, centres between players or uses another approach in local co-op.
- How rivers work: boundaries, shallow crossings, bridges, swimming or boats.
- Combat depth, equipment, progression and difficulty.
- Whether players share inventory and quest progress.
- The first village, NPCs, mission and enemy.
- The exact visual palette, sprite scale and animation style.

## 15. Scope discipline

Do not build the entire open world, a large inventory, complex skill trees, online infrastructure or a large quest system before testing the basic feel. Prioritise a small, enjoyable, expandable game.
