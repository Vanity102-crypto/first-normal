# How Stillfall gets its picture, and what to reach for next

Short notes from looking at how painterly 3D games (Journey, ABZU, Sky, Alto's Odyssey, Ori, Tunic) get their look, and what of it fits this engine (three.js, our own shaders, half float targets, no build step, must hold 145+ fps on a desktop card and stay playable on a phone).

## What those games do

- **One light, a few big shapes, value before detail.** Journey and ABZU keep a tiny palette per area and let the sun and fog do the work. Detail only shows up close and fades before it can flicker. Every world here already has its own sky, sand and grade, so the rule for new effects is: no new colours, reuse the world's sun, sky and sand.
- **Sand is mostly a normal map plus light tricks** (Journey, GDC 2013 "Sand Rendering in Journey", and Alan Zucconi's breakdown). Lambert with extra contrast, a grain normal, wind ripples blended in by slope, a rim term at grazing angles, an "ocean" specular so dunes read like water, and glitter from grains with random normals. We had all of these except real ripples.
- **Fog carries the sky colour, brighter toward the sun** (Inigo Quilez, "better fog"). Fog colour mixes toward the sun colour by pow(dot(ray, sun), 8) so haze glows where the light comes from. Height fog is exp(-b*y); integrated along the ray it becomes (a/b) e^(-b oy)(1 - e^(-b T ky))/ky. Ours already uses the sky in the ray's direction (which has the sun glow in it) and thickens low ground.
- **Bloom without fireflies.** The Call of Duty Advanced Warfare method (13 tap down, 9 tap tent up) is what we use. Its missing piece was the Karis average on the first step: weigh each tap by 1/(1 + brightness) so one bright pixel (a glint, a spark) can not flash the whole glow.
- **Tone mapping.** ACES (our curve, Narkowicz fit) is punchy but pushes bright oranges to yellow and blues toward purple. AgX (Blender 4, three.js has it) keeps hue in highlights but looks flat without a look on top. Our images measure soft already (no clipping, lifted shadows by design), so the curve stays. If the sun ever looks yellow-clipped, the cheap fix is to mix the per-channel curve with the curve applied to brightness only, near white.
- **Banding.** Dither once, at the very end, after gamma, with triangular noise of about one step of 8-bit colour. White noise from a sine hash can pattern on some mobile GPUs, an integer hash does not.
- **Anti-aliasing.** Temporal AA is what makes Sky and modern engines clean, but it needs motion vectors for every shader, ghosts at our speeds, and soft-blurs a painterly picture. Not worth it here. Instead: MSAA on the main pass (we have it on medium and high), and fade every fine pattern out before it gets finer than a pixel, using fwidth() of the pattern's own coordinate. That is what stops shimmer.
- **Particles that read as material.** A disc is a dot. Light particles look like light when drawn as the short line they travel in a frame (sparks, embers, rain), and dust looks like dust when it is small, brighter toward the sun (forward scattering) and dim away from it.
- **Contact.** ABZU and Journey darken where things meet the ground. We already do this three ways: SSAO on medium and high, a sun shadow plus a soft blob under every creature baked into the ground shader, and the "corners at the ground" darkening in the stone and creature shaders.

## What was changed in round two (see the report for costs)

- Sand: wind ripples with a long back and a steep face, running across the wind, wandering and breaking, faded by fwidth.
- Bloom: Karis weighting in the first down step.
- Air motes: tiny cores, lit toward the sun, drawn as streaks of their motion past you.
- Sparks (glowing particles): streaks along their velocity relative to you, with a hot core and a soft edge.
- Dither: triangular noise from an integer hash.
- Landings, boosts and anything else that rings the ground right under you flash the droplet's own light onto the sand round it for a moment.
- Sand glints fade out (by fwidth) before they get smaller than a pixel.

## What was changed in round four (light)

- Under water, light comes from the waves: caustics made by bending a fine net of rays through one patch of water (Evan Wallace's method), read by the floor, the shafts and the surface. Colour goes red first with depth.
- Real cast shadows in two maps, moved by whole texels so edges do not crawl.
- Snow is exposed for the snow: a mid grey base with a strong blue fill, so the sunny side keeps its ripples instead of burning out.
- Grass is lit through its tips when the sun is low. Stone gets a thin edge of sky light so it stands off a dark background.
- Any repeating picture laid on a steep slope shows its grid. Turn it, warp it by a slower noise, or mix two sizes that never line up.

## Rules for the next change

- Measure before and after: JavaScript time per frame (`JS()` in the test helper stubs the renderer), and count texture reads and loop steps per pixel for any shader change.
- Anything heavier goes behind `V.q > 1` (top quality) only. `adapt()` in main.js lowers quality on slow machines, so every effect must also look right at q 0.
- New fine detail must fade with fwidth before it aliases.
