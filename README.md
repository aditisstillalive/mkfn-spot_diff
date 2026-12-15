# Second Glance: The Postcard Forgery Bureau

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aditisstillalive/mkfn-spot_diff/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aditisstillalive/mkfn-spot_diff/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the desktop browser. You are an inspector at the
Postcard Forgery Bureau: every case puts an original postcard beside a forger's copy, and you
mark each slip before the clock runs out.

![The hunt](screenshots/1-hunt.jpg)

- **Every picture is painted in code.** Districts (harbour, night market, glasshouse) compose a
  fresh postcard from a seed out of ink-and-gouache props drawn with Canvas 2D.
- **A forger, not a fixed answer key.** `game/src/forger.js` lists every possible edit (colour,
  missing, shape, moved, size, flipped, count), throws out the too-small and the covered, and
  picks a varied, non-overlapping set for the case's tier.
- **The hunt:** countdown with +3s per find and −5s per miss, streak multiplier, misfire lock,
  a loupe hint that closes in on a spot, ink rings on both cards, an evidence ledger of
  clippings, stars, best scores and a case board.
- **Sound** is synthesised with WebAudio; **keyboard play** (arrows + Space, H, P, M) is complete.

Play: `node serve.ts`, then open http://localhost:8080. No build step, no network.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
Screenshots: `tools/shoot.sh` renders them from the game's own `?shot=` scenes.

MIT licensed.
