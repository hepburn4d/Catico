# Catico — Project Status

_Last updated: 2026-12-15_

## Current phase: First playable game foundation

The game is now the root GitHub Pages experience. The former `prototype/` folder has been removed; the playable build lives in the repository root (`index.html`, `style.css`, `game.js`). This is an early playable foundation using placeholder shapes and browser Canvas. The fixed test arena has now been replaced with an endless, chunk-generated landscape.

## Agreed direction

- Browser-based three-quarter top-down cat adventure, with the final visual target being colourful pixel art.
- **Prototype art is deliberately temporary:** player cats are pink blocks with a direction marker; trees/obstacles are green or neutral blocks; enemies are red blocks; ground is a flat grass colour; items use distinct simple shapes.
- Keep rendering separate from simulation so placeholder blocks can later be replaced by cat sprites and environment art without rewriting gameplay.
- Target 60 FPS on desktop and Steam Deck; measure each target separately. Use the full available viewport while preserving world/sprite proportions and crisp pixel rendering.
- Provide player-selectable graphics preferences, including Performance/Quality presets and controls for optional effects and reduced motion.
- First target is a browser launched through Steam Big Picture/SteamOS, with one to three local players using controllers. Steam Deck is an explicit test device: test built-in controls and a USB-connected Xbox controller, as well as desktop PC controllers.
- Solo play and a target of up to three local players.
- Camera: smooth solo player-follow; co-op centroid framing, controlled zoom-out, a maximum separation tether and proximity bonus.
- All player characters are cats. Start with a ginger tabby; unlock other cat types by rescuing cats.
- Start with Sword and Shield; unlock classes through exploration. Target around 20 classes.
- Movement plus two primary buttons; characters automatically attack eligible enemies.
- Bosses may use playful cat-themed mechanics such as laser-pointer distraction and catnip effects.
- Characters receive generated personalities with quirks discovered through play.
- Each player can independently open a compact menu; their cat is picked up while other players continue. Camera tracks active players only.
- Each player has nine hearts/lives and chooses their own difficulty. Easy: ten-second timeout. Hard: permanent character death and a named grave.
- The first player establishes the shared world; guests advance it while earning eligible personal unlock progress.
- Remote joining/WebRTC and mobile touch are later phases, after desktop local co-op is reliable.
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
- [x] Implement an endless chunk-generated placeholder world, eight-direction keyboard/gamepad movement and obstacle collision.
- [x] Implement controller press-to-join, independent gamepad assignment and diagnostics.
- [x] Add solo-follow and early co-op centroid/zoom/tether camera behaviour for up to three players.
- [x] Add enemy pursuit, automatic close-range attacks and a simple cooldown ability.
- [ ] Tune movement feel, collision, camera and attack balance through hands-on testing.
- [ ] Expand local play to three controllers and test through Steam Big Picture/SteamOS.
- [ ] Test Steam Deck built-in controls in the browser.
- [ ] Test a USB-connected Xbox controller on Steam Deck as a separate player alongside built-in controls.
- [ ] Record browser/SteamOS mode, Gamepad API mappings, input assignment and measured frame rate for each test setup.
- [ ] Implement player menus, class/weapon loadouts and active-player camera tracking.
- [ ] Design and implement host-owned world saves plus portable player profiles.
- [ ] Prototype nine-heart HUD, per-player difficulty, Easy timeout and Hard permadeath/grave.
- [ ] Add character selection and local save support.
- [ ] Replace placeholders with final pixel art only after mechanics are validated.
- [ ] Verify the root Catico build on GitHub Pages.

## Next milestone: Explore the generated world

Walk in each direction and confirm the camera keeps following, new terrain appears smoothly, obstacles remain solid and enemies appear as you travel. Check that returning to previously visited areas does not regenerate or reset their current-session state. Then continue with hands-on controller and co-op testing.

Use Catico to answer these practical questions before expanding the game:

1. Does the world continue generating as you walk beyond the starting area in every direction?
2. Does eight-direction movement feel responsive at the current speed?
3. Do obstacle sizes and collision boundaries feel fair?
4. Is the automatic attack range and cooldown understandable while moving?
5. Does the camera remain comfortable with two or three players at different distances?

Suggested first test: join with keyboard, explore away from the starting area in several directions, move around obstacles and approach the red enemies. Then test one controller, followed by two independent controllers. On Steam Deck, test the built-in controls and USB Xbox controller together. Use Diagnostics to record what the browser actually detects.

After feedback, tune movement, collision, attack balance and camera behaviour. Then expand the core game systems in small playable steps.

## Known limitations

- Catico is the main playable site at the repository root; it is an early mechanics build.
- GitHub Pages settings and public deployment have not been verified.
- The current Catico build has not yet been manually tested in a browser, Steam Big Picture/SteamOS, Steam Deck or with a USB Xbox controller. Its displayed FPS is an in-game estimate, not a verified performance result.
- The current game uses browser Canvas with no external runtime dependency. Procedural chunks are generated for the current session only; world persistence and save/load are not implemented. Phaser 3 remains a provisional option for the fuller game and has not been installed or verified.
- The current build has only basic combat and camera/co-op logic. Character progression, player menus, difficulty/lives, save features and the full game systems are not implemented.
- The final cat roster, classes, personalities, story details and future mobile/online support remain design concepts to refine.
