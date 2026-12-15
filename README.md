# The Cat Adventure

A family-made, desktop-first browser-based cat adventure. The finished game is intended to be a colourful three-quarter top-down pixel-art action RPG, played solo or with up to three local players using controllers through Steam Big Picture.

## Website and prototype status

The current GitHub Pages entry point is [index.html](index.html), a responsive **Coming Soon** landing page. A first mechanics sandbox is available at [prototype/](prototype/). It is an experiment, not the first full game build.

The sandbox uses deliberately simple placeholder graphics: pink blocks for cats, green blocks for trees and obstacles, red blocks for enemies, and a flat grass-coloured arena. We will focus on movement, collision, camera behaviour, controller support and combat mechanics before investing time in finished pixel art. The placeholder renderer will be kept separate from the game simulation so proper sprites can be added later without rewriting mechanics.

## The story

A cat knocks an ancient jar off a shelf and accidentally releases an ancient evil. The evil possesses animals throughout the world, but cats are immune. The cats must rescue others, recover the scattered jar fragments, repair the jar and capture the evil. New Game+ brings back the same fateful jar incident.

## How it plays

- Play solo or in local co-op with up to three players.
- Every hero is a cat. Start as a ginger tabby and rescue other cat types to unlock them.
- Begin with Sword and Shield; discover and unlock a target roster of around 20 RPG classes.
- Move while characters automatically attack nearby enemies.
- Use two main buttons to manage attack modes and abilities.
- Stay close to teammates to gain cooperative strength bonuses.
- Open your own small menu without pausing the other players; change to unlocked classes and found weapons.
- Explore regions, rescue cats, defeat bosses and find jar fragments.

## First platform and controls

The first target is a browser launched through Steam Big Picture/SteamOS, with one to three local players on one computer. The Steam Deck is an explicit test target: we will test its built-in controls and a USB-connected Xbox controller, as well as desktop controllers such as 8BitDo. Keyboard input will also be available for solo development and testing. Mobile touch and remote multiplayer are later phases.

## Progression and co-op

The world is established by its host, while every player keeps an individual profile and unlock progression. Each player's menu and difficulty are independent. The solo camera follows the player; local co-op centres the camera between active players, zooms out within a limit and keeps the party within a maximum separation.

## Performance and display

The target is 60 FPS on both desktop and Steam Deck, measured on the actual devices. The game will adapt to the available viewport. The desktop target is 60 FPS, with the game adapting to the full available screen while preserving the proportions and clarity of its pixel graphics. Graphics preferences will let players favour performance or visual quality and adjust optional effects such as particles and screen shake. These are targets for the planned game; they are not implemented or tested yet.

## Project status

The first playable mechanics sandbox is now in the repository at [prototype/](prototype/); it is ready for initial hands-on testing, but has not yet been validated on target hardware. See [GAME_DESIGN.md](GAME_DESIGN.md) for the current design and [PROJECT_STATUS.md](PROJECT_STATUS.md) for the next implementation milestone.

## Development principles

- Build small playable increments and test on the actual target setup.
- Validate movement and mechanics with placeholder shapes before producing polished art.
- Keep the game free and use free/open-source technology and appropriately licensed assets.
- Maintain a playable build as the game grows.
- Involve the family in creative decisions.
- Record third-party asset sources and licences in [ASSET_CREDITS.md](ASSET_CREDITS.md).
- Do not add a formal project licence without an explicit decision.

## Try the mechanics sandbox

Open [the prototype](prototype/) in a desktop browser or on Steam Deck. Press Enter or select **Join with keyboard** to join with the keyboard, or press any button on a connected controller to join that controller as a separate player. Up to three local players can join.

- **Move:** WASD or arrow keys; controller left stick or D-pad.
- **Automatic attack:** move close to a red enemy.
- **Paw-power burst:** hold Space or controller A; it recharges automatically.
- **Diagnostics:** press D or select the Diagnostics button to see connected gamepads, indices, mappings, axes, pressed buttons and player assignments.
- **Fullscreen:** use the Fullscreen button.

This is a quick mechanics test. It does not yet include finished art, menus, saves, progression, proper class/weapon systems or the complete combat design. The prototype is implemented with browser Canvas and no external runtime dependencies; Phaser remains a candidate for the fuller game architecture.
