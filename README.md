# GrimReign: Shadows of Valroth

A dark isometric action RPG that runs in the browser. Pick one of six classes, fight down a 100-floor dungeon with a boss on every tenth floor, craft and enhance gear, and send your hero on expeditions.

Works with touch or keyboard, on phones and computers. The game is always landscape.

## Run it

The game is plain HTML, CSS and JavaScript, with nothing to install or build. It loads its data files over HTTP, so opening `index.html` by double-clicking will not work. Start a small web server in this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page, layout and styles |
| `data.js` | Classes, skills, gear, recipes, drop rates |
| `quests.js` | Townspeople and their quests |
| `core.js` | Saves, stats, town and dungeon building |
| `fight.js` | Combat, loot, chests, death and return |
| `trip.js` | Expeditions |
| `draw.js` | Drawing the world and effects |
| `ui.js` | Menus, bank, forge, shop, start screen |
| `net.js`, `supabase.js` | Accounts, online saves and the player market, and the Supabase library it uses (MIT) |
| `privacy.html`, `delete-account.html` | Privacy policy, and deleting an account without opening the game |
| `atlas.json`, `tiles.json` | Where each picture sits in its sheet |
| `art/`, `snd/` | Pictures, sounds and music |

## Saves

On its own web page the game signs players in, as a guest or with an email, and saves their heroes online with Supabase (`net.js`, `supabase.js`). The server decides who may change a save. While guest sign-in is switched off on the server, progress is saved in the browser's local storage, on that device only.

## Credits

Much of the art, sound and music comes from the [Flare](https://flarerpg.org) project and its contributors, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Images were cropped, repacked, recolored and compressed, and sounds were converted to MP3. Those files, and the changed versions here, stay under that license. See [flare-credits.txt](flare-credits.txt) and the [per-file credits](https://github.com/flareteam/flare-game/wiki/Credits). The Credits page in the game's settings lists the same credits. Many icons, buttons and spell effects were made with AI image tools.
