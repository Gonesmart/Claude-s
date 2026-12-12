# Video production rules (Roblox-style "In this town…" story shorts)

These rules apply to every video made in this repo, not only the snowman one.
The engine lives in `video/source/snowman/` (`lib.js`, `render.js`, `check.js`, `audio3.py`,
`scene4.html`). Start a new video by copying that folder, then replace the scene shots,
script, word timings and sounds.

## Must pass before rendering

Run `node check.js`. It dry-runs every frame and must print `violations: 0`. It reports:

- `A x B`: two characters, props, set pieces or the camera overlapping (nobody walks
  through anything). Intended contact must be allowed per shot with `allow(a,b)`.
- `CUT name`: a hero character partly outside the frame.
- `BLOCKED name<...`: a wall, house or other large piece hides a character.
- `BLOCKED a behind b`: one character hides another. Move the camera or the actors.

Then render a contact sheet with one frame per shot and look at every frame before the
full render.

## Characters

- Always shown complete, head to feet. Frame every shot with `frame([targets],{yaw,pitch,zoom})`,
  which uses `fitCam` to keep every target fully in view. Never hand-place a camera on a
  character shot. Crowd extras are the only exception.
- Small scenery between the camera and a character (lamp posts, fences, porch roofs,
  trees, bushes) is hidden automatically by `clearOccluders`. Do not rely on that for
  walls or houses; move the camera instead.
- Lamp posts within 7 units of the lens are hidden too, so they never fill a frame edge.
  Lamps further away stay, since they light night scenes.
- Every character has hair (or hair under a hat or beanie). The main character uses
  `hair:'cap'`.
- Arms hang from the shoulder joint with no gap to the body (`armsOut` 0 by default).
- Legs move only when the character actually travels. Use `go()` for walking or running
  (the stride follows the distance covered) and `P()` with no walk pose when standing.
  Never animate a walk cycle in place.
- Faces are expressive and match the line: use the `EXPR` set in `lib.js` (happy, excited,
  scared, shocked, worried, sad, serious, angry, shout, creepy, …). Characters blink, and
  speaking characters move their mouth (`talk:speaking(t,start,end)`).

## Camera and pacing

- A new shot every 2–3 seconds; no static shots. Every shot has movement (slow push-in,
  pull-out, orbit with `yaw`, or tilt with `pitch`) plus the gentle drift built into `frame`.
- Key words (the `EMPH` set) get a zoom punch and a red, tilted caption. Scares get
  `shakeNow()` and, where it fits, a red flash.
- One-word captions, lowercase, Lilita font, neon lime with a thick black outline.
- Top text pops for times, rules and sounds ("12:00 AM", "rule #1", "*knock knock*").

## Audio

- Voice: ai33.pro cloned voice, raised by +2 semitones (`rubberband=pitch=1.1225`), which
  keeps word timings unchanged.
- Background music: use the track the user supplies (currently `music2/user_bg.mp3`, looped
  with a short crossfade), ducked under the voice. If none is supplied, ask.
- Sound effects are real recordings only (Kenney CC0 packs, Freesound CC0 via Openverse).
  No AI-generated or synthesized sound effects.
- Final loudness about −14 LUFS.
- Keep `CREDITS.md` up to date for every asset that needs credit.
