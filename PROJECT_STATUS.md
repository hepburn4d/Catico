# Catico — Project Status

_Last updated: 2026-12-15_

## Current phase: First playable game foundation

The game is now the root GitHub Pages experience. The former `prototype/` folder has been removed; the playable build lives in the repository root (`index.html`, `style.css`, `game.js`). This is an early playable foundation using placeholder shapes and browser Canvas. The fixed test arena has been replaced with an endless, chunk-generated landscape. Build v0.5.0 adds independent corner menus for each player, controller-specific pause, keyboard-specific menus, corner-anchored hearts HUDs and a visible drop-in animation.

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
- [x] Add enemy pursuit, automatic close-range attacks, a simple cooldown ability and slow idle wandering when no players are nearby.
- [x] Add the starter Ginger Tabby / Sword & Shield selection and drop-in flow.
- [x] Add separate screen-corner menus for each player, independent controller pause, keyboard-specific menu controls and corner-anchored hearts HUDs.
- [x] Allow players to pick up their own character into the menu without pausing other players.
- [x] Add a second keyboard player for local testing (IJKL movement, U ability, 2 to join).
- [x] Add a visible build version and cache-busted game asset URLs.
- [x] Fix and verify Player 1 WASD/arrow movement in a browser-like input test.
- [ ] Tune movement feel, collision, camera and attack balance through hands-on testing.
- [ ] Expand local play to three controllers and test through Steam Big Picture/SteamOS.
- [ ] Test Steam Deck built-in controls in the browser.
- [ ] Test a USB-connected Xbox controller on Steam Deck as a separate player alongside built-in controls.
- [ ] Record browser/SteamOS mode, Gamepad API mappings, input assignment and measured frame rate for each test setup.
- [ ] Expand the starter menu into full cat/class selection and player-specific loadouts.
- [ ] Design and implement host-owned world saves plus portable player profiles.
- [ ] Prototype nine-heart HUD, per-player difficulty, Easy timeout and Hard permadeath/grave.
- [ ] Add unlocked cat/class selection and local save support.
- [ ] Replace placeholders with final pixel art only after mechanics are validated.
- [ ] Verify the root Catico build on GitHub Pages.

## Next milestone: Validate independent menus and local co-op controls

Join Player 1 with a controller or keyboard, select the Ginger Tabby and drop into the world. Join Player 2 and confirm their menu appears in a different corner. Open Player 1's menu and then Player 2's menu: both should remain visible independently, and neither should pause the other player. Test each controller's own Menu/Start button, plus Escape for keyboard Player 1 and Backspace for keyboard Player 2. Confirm the hearts HUD stays in each player's corner and the cat drops in from that corner. Check that the build label says v0.5.0.

Use Catico to answer these practical questions before expanding the game:

1. Do the menu and Play / Return flow feel clear?
2. Do WASD and IJKL both move their own cats reliably?
3. Does picking up one cat leave the other player in control?
4. Does the world continue generating, and do enemies wander when the party is away?
5. Does the camera remain comfortable with two players at different distances?

Suggested first test: use the keyboard for both players, try opening both menus at once, then test one controller followed by two independent controllers. On Steam Deck, test the built-in controls and USB Xbox controller together. Use Diagnostics to record what the browser actually detects.

After feedback, tune movement, collision, attack balance and camera behaviour. Then expand the core game systems in small playable steps.

## Known limitations

- Catico is the main playable site at the repository root; it is an early mechanics build.
- GitHub Pages settings and public deployment have not been verified.
- The current Catico build has not yet been manually tested in a browser, Steam Big Picture/SteamOS, Steam Deck or with a USB Xbox controller. Its displayed FPS is an in-game estimate, not a verified performance result.
- The current game uses browser Canvas with no external runtime dependency. Procedural chunks are generated for the current session only; world persistence and save/load are not implemented. Phaser 3 remains a provisional option for the fuller game and has not been installed or verified.
- The current build has only a starter character menu and basic combat/camera/co-op logic. Full character/class selection, loadouts, difficulty/lives, save features and the wider RPG systems are not implemented.
- The final cat roster, classes, personalities, story details and future mobile/online support remain design concepts to refine.


### v0.5.0 — Independent corner menus

- Replaced the single shared pause overlay with separate per-player corner menus.
- Controllers join into their own menu; Gamepad button 9 toggles only that controller's menu and button 0 confirms menu choices.
- Keyboard Player 1 uses Escape / WASD and Space; keyboard Player 2 uses Backspace / IJKL and U.
- Added corner-anchored personal HUDs and hearts; cats animate into the world from their menu corner.
- Removed the global Pause button to avoid pausing the wrong player.
- Validation: JavaScript syntax check and simulated keyboard/controller menu interaction passed. Real browser, physical controller, Steam Deck and GitHub Pages verification remain outstanding.


### v0.5.0 — Persistent saves and touchscreen input

- Added versioned local world storage: stable world ID/seed, discovered chunk coordinates and defeated enemy spawn IDs.
- Added separate local player profiles by player slot, storing last position, current hearts, starter selection and difficulty setting.
- Added periodic autosave and save-on-page-hide, plus a visible save status indicator.
- Added a touchscreen join option, virtual joystick, ability button and personal menu button. Touch controls are shown only for a joined touchscreen player on coarse-pointer devices.
- Added a portrait-orientation hint recommending landscape.
- Validation: JavaScript syntax passed. Simulated storage round-trip and touch pointer tests are in progress; real device testing remains outstanding.
