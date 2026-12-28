# The sun carriers (Amber): paused, not finished

Nothing here is wired in. `rare.js` and `rareview.js` do not import these files, so the game plays as if they were not there.

Written:
- `play/js/carrybody.js`: the giant, sculpted after Callum's drawing 14 (tall, flat headed). Tested: h 1.5 gives 32,456 triangles in 220 ms, h 1.2 gives 50,676 in 294 ms.
- `play/js/carry.js`: where they walk, where each foot stands, the sun on its rope. Its syntax is checked, but it has never been run.

Missing:
- `carryview.js` (body shader with the four planted feet, eyes, streamers, pole, cords and triangle harness, the sun itself, evening light in `tone()`).
- `rare.js`: add `Carry` to WHO. `start` needs the sky's sun direction as a third argument, `rareview.js`: add to VIEWS, and let clear sky, rays and music come back once `night` is 1, while the kind stays on so the dusk holds until the portal.
- `raresnd.js`: a `carry` music method and `xr_step`, `xr_under`, `xr_dusk`.
- Pictures in motion, the timing check, `glcheck.py`, the picture beside drawing 14.

The idea: all through Amber there is a low sun. This is the evening you see what holds it up. Two giants 1,500 m tall walk abreast with a pole on their shoulders and that very sun hung between them, starting exactly where the sky's sun is drawn (the sky's own disc fades by `uDisc`). They cross your path, you fly between them under it, and then it is night in Amber, because they took it with them. No danger beyond bumping a foot. Quiet stretch around 2454 to 2998 m, end near s0 + 4300. Check r9-flow's slopes first.

Next after it: Knifewing (Bloom), Shen (Tide, drawing 13), Raiju (Squall, drawing 11).
