# Droplet — Doomsday Battle

[Play in your browser](https://haoruikun.github.io/Droplet/) · [简体中文](README.md) · [Developer guide](guide/DEVELOPMENT.md) · [Code license](LICENSE) · [Asset notes](ASSETS.md)

> We have not obtained formal permission from the rights holders to use material from *My Three-Body* (《我的三体》) or the song *Night Voyager* (《夜航星》). These materials are excluded from the open-source portion of this project and its MIT license. All rights remain with their respective holders.

![The inspection aboard Mantis](guide/cover.jpg)

Pilot a reflective probe through a formation of 2,000 ships in this third-person WebGL game. Break out of the carrier Mantis and pierce 60 ships in 60 seconds. Use a desktop browser with a mouse and keyboard. The game UI is in Simplified Chinese.

Select **直接出舱** in the lower right to skip the prologue. Hover over the fleet and hold the left mouse button to follow the predicted path. Your first attack starts the clock. Keep hits within 2.6 seconds to sustain a combo. Gold targets score double. The fleet starts retreating after 10 seconds. Incoming red beams deflect off the probe in blue.

![Fleet encounter](guide/flight.jpg)

| Control | Action |
| --- | --- |
| Left click / hold | Single pass / chain through a row |
| Hold right button and drag | Slow time and steer |
| WASD / Q and E | Move / descend and ascend |
| Hold Space | 10× boost |
| C / R | Face the fleet / restart from the hull breach |
| Esc | Pause play or skip a cinematic |
| P / M / F | Pause / mute / fullscreen |

For untimed practice, pause and choose **自由飞行**. The default theme, *Night Voyager* (夜航星), starts at the hull breach and continues through the finale. Open **音量设置** to adjust the mix or select a music file. The file stays in the current page and is discarded on reload. Scores and volume preferences use local storage. Includes flashes and brief camera shake.

## Run locally

Run `python3 scripts/build.py` with Python 3.9+ and open `docs/index.html`. All assets are bundled. Rebuild after edits and commit the updated `docs/index.html` alongside the source. GitHub Pages automatically publishes `/docs` on pushes to `main`.

## License scope

This is an unofficial fan project. The [MIT License](LICENSE) covers our original code and synthesized audio. Three.js retains its [own license](vendor/LICENSE.txt). The project grants no rights to copy, adapt or redistribute the third-party material in the repository, browser game or offline HTML. See the [list of affected files](ASSETS.md).
