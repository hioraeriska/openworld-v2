# AURELIA — Crown of the Tide

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/hioraeriska/openworld-v2/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/hioraeriska/openworld-v2/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

A complete, original open-world adventure that plays offline in a desktop
browser from static files. You are the Tide Ranger: walk, ride Comet the mare,
or sail your skiff across Tidehaven Harbour, Lantern Market, Whisperpine
Forest, Mirror Lake, the Saffron Dunes, Castle Aurelia, Mount Cinder and the
Starfall Lighthouse. Follow the golden route on the minimap (or the full map,
**M**), gather tide pearls, drive off reef wolves, light the lighthouse and
three braziers, find the golden key, defeat the Crown Warden and carry the
Crown of the Tide to the Sky Shrine.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

- **WASD / Arrows** move · **Shift** sprint / gallop · **Space / Click** sword · **F** bow
- **E** talk / ride Comet / sail the skiff / open chests / light braziers
- **Enter** new game · **C** continue save · **Q** potion · **M** full map · **J** quest journal + inventory
- **Wheel** zoom · **P** pause/settings · **N** mute · **V** volume · **G** effects on/off · **S** save · **R** restart

Eight quests, nine named villagers with dialogue, a rideable horse and a
sailable boat, wolf, crab and boss combat with health bars, XP and levels,
gold, pearls and potions, treasure chests, a main menu with new/continue,
save/load with autosave on quest complete, a quest journal and inventory,
a compass with quest marker, a living minimap and full parchment map with
landmarks and route, a day-dusk-night cycle with rain showers, settings
for sound, volume and effects, synthesized sound, pause, game-over and
win screens — no network, no libraries, plain Canvas.

## Layout

- `game/` — the playable game (`index.html` + `src/` modules, one job each:
  `config` world data, `world` terrain and scatter, `render` painting,
  `hud` panels and maps, `audio` synthesized sound, `main` quests and combat)
- `screenshots/` — four real renders of the game
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for `game/`

MIT licensed. All art, names, music and code are original to this entry.
