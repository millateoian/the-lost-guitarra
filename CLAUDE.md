# The Lost Guitarra

Read `HISTORIA.md` too: everything Álvaro asked for, in order, and what is still open. Speak Spanish with the owner, in simple words and short messages. Setup: `npm install`; for the art tools also `pip install -r tools/requirements.txt`.

A 2D platformer in modern, full-colour Cuphead style, for browser (computer and tablet), made from Álvaro's own FlipaClip drawings (`art/capturas`). The owner and Álvaro write in Spanish; all game text is in Spanish.

## Working rules (from the owner)
- Always in the cloud: the owner has no PC. Do everything technical yourself and never ask them to run commands. Speak Spanish, short messages, no technical words.
- Save every step in a GitHub branch: the cloud environment can be erased at any time.
- Make the change, test it (Chrome of the environment, `CHROME_PATH`) and show screenshots. Once the owner approves, publish it yourself by bringing it to `main`, then check https://millateoian.github.io/the-lost-guitarra/. Never touch `main` before that.
- Characters are Álvaro's drawings: never replace them with generated pictures.
- The repo is public: no keys and no personal data in it.

### Gemini (`tools/gen.py`)
- You may use it when a new picture is needed. The key is set in the environment: a network secret for `generativelanguage.googleapis.com` (header `x-goog-api-key`, no prefix) or the variable `GEMINI_API_KEY`. Never show it, never save it in the repo, never ask for it in the chat.
- The key is not the owner's: it belongs to the person who helped start the game, and that person's account pays. Limit: 10 USD a month, about 0.10 USD a picture, so do not repeat pictures needlessly.
- If it fails, read the error and explain it in simple words. Limit, quota or balance: say that the key is that person's and its limit was reached, that the owner broke nothing, that the limit renews on the 1st of each month, and that if it is urgent or the balance ran out they must talk to that person. Any other error (key invalid, deleted or not set): say which one and to ask that person.
- While Gemini does not work, go on with the rest: draw with code or use pictures the owner attaches.
- A 401 "Expected OAuth 2 access token" on every call, even the model list, was seen when the network secret was saved under the header `Authorization` instead of `x-goog-api-key` (2026-12-28).

## Story and names
Álvaro (purple, the player), a university student, promised his grandfather to keep his guitar for ever. Fabrizio (red, sunglasses, millionaire villain) stole it. Goal: fight through the enemies and get it back.
- 82 (the white robot with a blue eye; Álvaro named it): Álvaro's friend, gives the hints. In the code it is `Robot`/`bot`.
- Luchadores: grey fighters with orange fists (police ones in blue). Pejelagarto: green lizard, a shapeshifter (the cat is really him), his move is to spin. El Guardián Conejo. El Espíritu de la Arena steals 82 and wears him as a mask to shoot purple rays. El Gordote Radiactivo (the big fat one).
- The bear: Álvaro has not drawn one, ours is generated in his style: medium build, neither thin nor fat, and never change its face (he loves it). The gorilla of level 13 is generated in his style too: swap it if he draws one.
- 41 (the grey robot with a red skull): Fabrizio's companion. Álvaro's rule: he appears in NO level, only at the very end of the game. His pictures (`e_on`, `e_off`) and an old hovering behaviour (`Mob` kind `bot`) wait there unused.
- El rojo y el azul (Fabrizio's bodyguards, not very evil): only in the opening scene of level 2, where they die in the acid; do not use them again.
- Drawn, not in the game yet: scientist with a machine and a blue guitar (the villain's guardian), yellow four-armed man (the villain's STATUE, to be destroyed near the end; Álvaro will tell more), yellow square ones.
- Álvaro only punches and kicks. He never shoots.

## Levels: walk, fight, walk, fight...
1. El callejón: random Luchadores (26). 2. El Pejelagarto: a sewer pipe with 3 floating floors over a radioactive pool. Opening scene (Álvaro's story, `PRE[2]`): in an old wooden house the red and the blue one ask if that cat is normal, the cat gets angry and transforms, the rotten floor breaks and all fall into the pipes; red and blue die in the acid.
3. ¡Salva al oso! (Álvaro's design): a forest, 30 Luchadores about to roast a bear; beat them all and free it.
4. El Guardián Conejo (Álvaro's design, keep these rules). Phase 1: shoots carrots and calls soldiers: dynamite ones explode, parachute ones only hurt on touch, gun ones shoot. Then the small rabbit comes out, hits the floor with its head and buries itself. Phase 2, the SMILING rabbit (drawing 8606_5, waist up) comes out of the ground and throws carrots with its paw (never the green pots of 8605, he said they have nothing to do with it): orange plain; yellow big explosion on the floor; blue chases, touching it only slows and freezes him (no damage), on the floor it leaves an ice wall; purple plain but very fast; green poisons, 3 hearts over time (our addition: a heart cures it); winged one-eyed one marks him and dives after one second. Phase 3: a robot that only shoots lasers.
5. ¡Salva al presidente! (Álvaro's story): the president is the crab, locked in a cage in a mine; free him, everything falls down while he follows, then both ride mine carts out (`src/mine.ts`). Outside he falls on a burning heap of rubbish BAGS (never a trash can) and shouts "¡Ayuda! ¡Me quemo!"; Álvaro celebrates, turns round, sees him burning; Fabrizio says he will tell the police and the judge; Álvaro runs away. From here on the president is dead: no crab may appear again.
6. La gran fuga (Álvaro's story): the Juez Resorte (a spring with a wig) does not believe him: life in prison. He digs out with a spoon (`src/cell.ts`, caught digging = he loses all his lives and starts the tunnel again, his rule) and fights the Luchadores, who are the police.
7. Desert, police Luchadores. 8. El Espíritu de la Arena. 9. Radioactive junkyard, mutant carrots, and acid rain that needs the umbrella (his idea; `src/rain.ts`, hold U or E or the PARAGUAS button; beams also cover; enemies wait with their hands over their heads). 10. El Gordote. (7 to 10 are our invention around his characters.)
11. La bomba del banco (Álvaro's mission: get to the end of the bank and defuse the bomb; `src/bank.ts`). Our additions: the clock (`TIME`, per checkpoint; 20 s more after each knock-out) and three wires cut in the order 82 says, a wrong one costs 10 s. The bomb, vault, safe and desk are painted like the background (the owner asked for it).
12. El Rey Luchador (Álvaro's boss: the crowned hooded one with the staff, drawing 8592; he THROWS Luchadores and CALLS Luchadores; `src/king.ts`). Our additions: a thrown one can be punched back at him, staff shock waves, the slide, and at half life his second drawing (black eyes, loose cables) with lightning.
13. ¡Salva al gorila! (Álvaro's story: the Luchadores hunt a gorilla in the jungle for fun; `src/jungle.ts`, `src/hunt.ts`). Our additions: safari hats, nets that hold him until he punches his way out (no damage), and the freed gorilla fights beside him in the last brawl.
14. Los Tres Ojos (Álvaro's boss and story, drawing 8604; `src/eyes.ts`): he asks "¿Confías en mí?" with two answers. NO: Álvaro fights him (`Ojos`). SÍ: he asks to open Álvaro's forehead, Álvaro accepts, the three eyes get in and he turns bad; the player is then 82 (`Player.robo`; Álvaro's idea: he shoots lasers and heart-shaped bombs) and beats the bad Álvaro (`Malo`); the eyes come out and he is himself again. Keep the forehead scene a cartoon: light and a jump, no knife and no blood there; once the eyes are in, the bad Álvaro ALWAYS smiles with bleeding eyes (`weep`), in the slides and the whole fight, until the eyes come out; only in level 14 (the owner asked for it; big picture `art/posters/alvaro_malo.png`). Our addition: all the attacks. In the console: `__g.setTrust(true)` before `start(14)`; bots: `YES=1`.
15. El monstruo de basura (Álvaro's mission, drawing 8607; `src/trash.ts`): the trash monster and the opossum are together; build a machine to cut him: take the knife out of the sign, put it in the machine, wait until he passes and cut. If he touches you, you are out. Nothing else hurts him. Our additions: the gear and the motor, the platforms where he cannot reach, the chase, the rubbish he throws, the opossum's bites (she can be stunned with a blow), and that pieces already on the machine stay after a knock-out. Art: `ONLY=dump python tools/build.py`. Bot: `dev/bots/dump.mjs` (`SK` = how careful; about 1 restart when careful, 3 to 4 when careless).
16 and 17: ask Álvaro. 18: a wolf bites Álvaro and he becomes a werewolf, but he is still good and finishes his mission. Near the end: destroy the villain's statue. The end with Fabrizio and 41 is still to come.
The second story of level 14 (he said yes) uses the keys 114 and 116 in `PRE` and `ENDS`.
Story scenes are slides in `src/main.ts`: `PRE[level]` before a level, `ENDS[level]` after it. Open levels are saved in `tlg.open2` (the older `tlg.open` had 8 levels and is converted).
A level opens only when the one before it is beaten (his rule: choosing freely is cheating).

## What the owner wants
- Characters stay his drawings, cleanly cut out: holes between limbs are transparent, never white.
- Fluid animation with in-between frames. Playable with WASD + keys and with on-screen stick + buttons.
- A public link to share with anybody, that can be added to the home screen as an app.

## How it works
Vite + TypeScript + Canvas 2D, no engine. `npm run dev`, `npm run build`, `npx tsc --noEmit`. Fixed 1/60 step, 720 units high.
- `src/rig.ts` poses: heads, gloves and boots are cut-outs; arms, legs and torso are redrawn as curves with the same ink so they can bend. `src/world.ts` player and Luchadores, `src/boss.ts` Pejelagarto, `src/bosses.ts` the other bosses, `src/foes.ts` small enemies, carrots and rays, `src/levels.ts` walking levels and arenas as data (add levels there), `src/main.ts` scenes, levels, HUD, `src/input.ts`, `src/audio.ts` (synth effects, music files), `src/fx.ts`.
- Art: `tools/cut.py` and `tools/cut2.py` (screenshots -> `art/cut`; cut2 = hand-guided cuts of hard pages), `tools/build.py` (-> `public/img` + `src/atlas.json`; `SKIPBG=1` skips backgrounds), `tools/gen.py` (backgrounds and music with Gemini, optional: see the note at its top; without a key the owner can make a picture in Google AI Studio or the Gemini app and attach it, or draw it with canvas code like the flames in `src/main.ts` and the umbrella in `src/rain.ts`), `dev/poses.html` shows every pose.
- Testing: `window.__g` in the console: `start(level)`, `run(frames)`, `s` (state), `p`, `boss`, `story(i)`; `p.god = true` is invulnerable. Each knock-out in a row gives one extra heart, up to 3.
- Difficulty: `dev/bots` holds a clumsy "child" player with endless hearts that counts the hearts lost per fight (needs Chrome; run them from `dev/bots` with `npm run dev` going; e.g. `LVL=4 N=30 node shot.mjs <url> out 1280x720 0 boss.mjs > K4.txt; python sum.py K4.txt`; level 2 uses `peje.mjs`, walking levels (1, 3, 5, 6, 7, 9, 11, 13) `walk.mjs`). The owner found the first Pejelagarto too hard (6.2 hearts). At about 4 the bosses were then a little too easy: they asked for a point halfway to the first version, for all of them (2026-12-27). Target: about 5 for every boss, under 3 for walking levels (level 5 about 4, its cart ride is a checkpoint of its own; level 9 about 3.5 since the acid rain). Bosses drop a heart at 75, 50 and 25%.
- The pool throws the player back with a computed arc (`rescue` in `main.ts`): keep it, a plain bounce could not reach the middle floor and chained falls.

## Publishing
GitHub Pages serves the folder `docs/` of the branch `main` (repo Settings > Pages > Deploy from a branch > `main` > `/docs`). `docs/` is the finished game: never edit it by hand. To publish: `npm run publicar`, commit the sources and `docs/` together and bring them to `main`; the link shows the new version a minute or two later (check it there). No key is needed. Work on a branch, test, show screenshots, and bring it to `main` only when the owner says yes. The site asks search engines not to list it (`noindex` in `index.html`). The repo is public or private as the owner chose: never put keys or personal data in it.
The game is an installable web app (`public/manifest.webmanifest`): on the iPad, Safari > Share > Add to Home Screen. Progress is saved in each device's browser, per link.

iPad: touches can have negative ids in Safari, so never use the sign of a `pointerId` as a flag (it killed the stick once).
