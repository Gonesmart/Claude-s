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

Also run `node scan.js`. It reports characters that pop in or out in the middle of a shot
and real 3D mesh overlaps between any body part (or held prop) and any scenery mesh,
including scenery that has no collision outline. Fix everything it lists except intended
moments (a snowman destroyed by the shovel, a character hidden behind a closed door).

Then render a contact sheet with one frame per shot and look at every frame before the
full render.

## Characters

- Always shown complete, head to feet. Frame every shot with `frame([targets],{yaw,pitch,zoom})`,
  which uses `fitCam` to keep every target fully in view. Never hand-place a camera on a
  character shot. Crowd extras are the only exception.
- Small scenery between the camera and a character (lamp posts, fences, porch roofs,
  trees, bushes) is hidden by `clearOccluders`. The planner decides this once per shot and
  keeps it hidden for the whole shot, so nothing flickers on and off. Do not rely on it
  for walls or houses; move the camera instead.
- Lamp posts that overlap a character on screen, fill a large part of the frame, or stand
  within 14 units of the lens are hidden the same way. Lamps in the background stay.
- Characters never swap or appear in the middle of a shot. To show a different character,
  cut to a new `shot()`. Someone arriving walks in, or is revealed by a door.
- Anything a character holds (a shovel, a box) counts as part of the body: aim it at what
  it should touch.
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

- Camera near eye level: `frame` caps the tilt at 0.3 rad (about 17°). No top-down views.
- Long lens: 38° by default, capped at 42°, so there is no wide-angle distortion.
- The camera path is planned before rendering (`window.__prepare`, run by `render.js`):
  the target centre and distance are smoothed per shot, so the camera never breathes in
  and out as arms and legs move. If a shot's camera would end up inside a house or tree,
  the planner raises the angle or widens the lens a little for that whole shot.
- A new shot every 2–3 seconds; no static shots. Every shot has movement (slow push-in,
  pull-out, orbit with `yaw`, or a gentle tilt with `pitch`) plus a small drift.
- Keep zoom punches and shakes small: they are accents, not wobble.
- Key words (the `EMPH` set) get a zoom punch and a red, tilted caption. Scares get
  `shakeNow()` and, where it fits, a red flash.
- One-word captions, lowercase, Lilita font, neon lime with a thick black outline.
- Top text pops for times, rules and sounds ("12:00 AM", "rule #1", "*knock knock*").

## Audio

- Voice: ai33.pro cloned voice, raised by +2 semitones with formants preserved
  (`rubberband=pitch=1.1225:formant=preserved`), so it sounds natural, not robotic, and word
  timings stay unchanged.
- Background music: use the track the user supplies (currently `music2/user_bg.mp3`, looped
  with a short crossfade), ducked under the voice. If none is supplied, ask.
- Sound effects are real recordings only (Kenney CC0 packs, Freesound CC0 via Openverse).
  No AI-generated or synthesized sound effects.
- Final loudness about −14 LUFS with no clipping (peak below −1 dBFS).
- Keep `CREDITS.md` up to date for every asset that needs credit.
