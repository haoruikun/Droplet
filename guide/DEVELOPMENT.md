# Development

Use Python 3.9+ to run `python3 scripts/build.py` from the repository root. The script combines the bundled library, browser scripts and a fixed set of audio assets into a single UTF-8 document. Run it again after editing the source.

## Code map

- `src/base.js` and `src/fleet.js` initialize the renderer, sky and instanced fleet.
- `src/game.js`, `src/controls.js` and `src/response.js` implement flight, collisions, scoring and the fleet response.
- `src/prologue.js`, `src/intro.js`, `src/breach.js` and `src/outro.js` handle cinematic sequences.
- `src/effects.js` pools debris and visual effects. `src/music.js` controls the mix.
- The build order matters. The JavaScript files share a single closure.

## Browser tests

Use Node.js 22+ and an installed Google Chrome with WebGL and AAC support. Install the test dependency locally. The game does not require Node.js to run.

```sh
npm install --no-save --package-lock=false playwright
CHANNEL=chrome node tests/smoke.cjs
CHANNEL=chrome node tests/round.cjs
```

The smoke test plays offline, checks the prologue, music import, controls and mode switch. Pass the full Pages URL to test the deployment instead. The round test starts from the first inspection frame, waits for the final warning, plays a complete timed game and verifies the battle report, ending, music fade and restart. It saves screenshots under test-results.

## Audio

We have not obtained formal permission from the rights holders to use material from *My Three-Body* (《我的三体》) or the song *Night Voyager* (《夜航星》). These materials are excluded from the open-source portion of this project and its MIT license. All rights remain with their respective holders. See the [asset notices](../ASSETS.md) before publishing a build.

The binary assets are included for repeatable builds. The two cinematic clips are bundled separately as `mantis.m4a` and `bridge.m4a`. The default theme is `yehangxing.mp3`. To regenerate the alternate score and impact sounds, install NumPy. The music generator also uses macOS afconvert. Run `python3 scripts/render-impacts.py` and `python3 scripts/render-score.py` on macOS. The PCM bank contains five interleaved 32 kHz stereo clips, each 71,680 frames long, with signed little-endian 16-bit samples.

## Deployment

Select Deploy from a branch under Settings → Pages and choose `main` and `/docs`. Build locally and include `docs/index.html` in your commit. GitHub Pages publishes that directory automatically when you push to main. The game has no backend or analytics.
