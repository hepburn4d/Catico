# Project Status

_Last updated: 2026-12-15_

## Current phase: Concept refinement – ready for first prototype

The repository contains the responsive Coming Soon landing page and design foundation. The latest family design discussion has established the game's central cat theme, story premise, camera direction, auto-attack combat concept and local co-op behaviour. No playable game has been implemented yet.

## Agreed direction

- Browser-based top-down pixel-art cat adventure for phones, tablets and PCs.
- Solo play and a target of up to three local players.
- Camera option A: smooth player-follow camera in solo; in co-op, centre on the average player position, zoom out within a limit and prevent players moving beyond a maximum separation.
- Co-op proximity should reward staying together with a party-strengthening aura/bonus.
- Randomised/suitable safe starting location after party selection.
- All player characters are cats. Start as a ginger tabby; unlock further cat types by rescuing cats.
- Start with Sword and Shield; unlock classes through exploration. Target around 20 classes.
- Movement plus two primary buttons; characters automatically attack eligible enemies. Buttons manage attack modes and ability options/activation.
- Bosses may use playful cat-themed mechanics such as laser-pointer distraction and catnip effects.
- Characters receive generated personalities with quirks discovered through play.
- A compact party menu lets players select characters; Done drops them into the world. Opening the menu picks that player's cat up while the world continues running.
- Main story: a cat breaks an ancient jar, releasing an evil that possesses animals but not cats. Recover jar fragments, repair the jar and recapture the evil. New Game+ repeats the jar-breaking opening.
- Phaser 3 remains the provisional technology recommendation.

## Current deliverables

- [x] Record initial game concept.
- [x] Establish provisional technical direction.
- [x] Establish asset-credit and licensing expectations.
- [x] Add responsive Coming Soon landing page at `index.html`.
- [x] Capture cat-based races, unlockable classes and jar campaign premise.
- [x] Capture solo/co-op camera, party cohesion and menu/drop-in concepts.
- [ ] Confirm GitHub Pages deployment settings and verify the public page.
- [ ] Implement game shell and first playable outdoor area.
- [ ] Implement solo movement, collision and following camera.
- [ ] Implement keyboard, touch and gamepad input.
- [ ] Prototype automatic attacks and the two-button combat interface.
- [ ] Add second-player input and co-op camera/tether/cohesion.
- [ ] Test on phone, tablet and PC with an 8BitDo controller.
- [ ] Add character selection and local save support.
- [ ] Publish first playable build on GitHub Pages.

## Next milestone: First playable movement and auto-attack prototype

Build a small browser game with:
- one ginger tabby placeholder;
- Sword and Shield class;
- a safe outdoor starting area selected from a small set of layouts/spawn points;
- solo camera following the player;
- smooth movement and collision;
- touch, keyboard and gamepad input;
- one basic enemy and one automatic attack;
- an initial two-button attack/ability interaction.

Then add a second player to validate the defining co-op experience: average-position camera, controlled zoom-out, maximum player separation and a proximity-based party bonus.

## Known limitations

- The current site is a static Coming Soon page, not a playable game.
- GitHub Pages settings and public deployment have not been verified.
- No browser/device testing has been performed.
- Phaser 3 is a provisional recommendation, not yet installed or verified.
- No combat, character progression, camera logic, co-op or save features are implemented.
- The 20-class target, cat roster, personality system and story details are design concepts to be refined.
