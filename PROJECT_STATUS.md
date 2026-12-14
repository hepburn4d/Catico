# Project Status

_Last updated: 2026-12-14_

## Current phase: Concept and design foundations

The repository was inspected before this change. It contains the project design documents and now a responsive Coming Soon landing page.

### Direction captured

- Browser-based top-down pixel-art fantasy adventure.
- Mobile, tablet and PC support.
- Character creation with race and class choices; Cat is a priority race.
- Simple movement plus two primary action buttons.
- Exploration, missions, helping/rescuing people, enemies and bosses.
- Solo play and a target of up to three players.
- Local multiplayer first; future separate-device networking considered in the architecture but not implemented.
- Early and frequent family playtesting.

## Current deliverables

- [x] Record initial game concept.
- [x] Establish design pillars and first playable-slice scope.
- [x] Establish provisional technical direction.
- [x] Establish asset-credit and licensing expectations.
- [x] Add responsive Coming Soon landing page at `index.html`.
- [ ] Confirm GitHub Pages deployment settings and verify the public page.
- [ ] Confirm first-slice design through family iteration.
- [ ] Create the browser game shell and first playable outdoor area.
- [ ] Test touch movement on a phone.
- [ ] Test keyboard and 8BitDo gamepad on PC.
- [ ] Add and test a second and third local player.
- [ ] Publish the first playable build on GitHub Pages.
- [ ] Add local save support when meaningful progress exists.

## Next recommended milestone: First movement prototype

Build only the minimum needed to answer the most important question: does moving a character around a small pixel-art outdoor area feel good on the devices we intend to use?

Acceptance checks:
- Loads from GitHub Pages as a browser game.
- Responsive canvas fits phone and desktop screens.
- Character moves smoothly with collision.
- Touch, keyboard and gamepad inputs are supported.
- No console errors or obvious performance problems on target devices.
- Existing controls do not block the play area.

## Known limitations

- The landing page is a static Coming Soon page, not a playable game.
- GitHub Pages settings and public deployment have not yet been verified.
- No browser/device testing has been performed.
- Phaser 3 is a provisional technology recommendation, not yet installed or verified in this repository.
- Multiplayer and online connectivity are design goals, not implemented features.
