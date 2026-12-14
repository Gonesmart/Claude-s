# Video production rules (Roblox-style "In this town…" story shorts)

These rules apply to every video made in this repo, not only the snowman one.
The engine lives in `video/source/snowman/` (`lib.js`, `render.js`, `check.js`, `audio3.py`,
`scene4.html`). Start a new video by copying that folder, then replace the scene shots,
script, word timings and sounds.

## Must pass before rendering

Run `node check.js`. It dry-runs every frame and must print `violations: 0`. It reports:

- `crowd ... inside each other`: crowd extras standing inside one another.

- `A x B`: two characters, props, set pieces or the camera overlapping (nobody walks
  through anything). Intended contact must be allowed per shot with `allow(a,b)`.
- `CUT name`: a hero character partly outside the frame.
- `BLOCKED name<...`: a wall, house or other large piece hides a character.
- `BLOCKED a behind b`: one character hides another. Move the camera or the actors.

Also run `node scan.js`. It reports characters that pop in or out in the middle of a shot,
real 3D mesh overlaps between any body part (or held prop) and any scenery mesh (including
scenery with no collision outline), and characters whose meshes go inside each other.
Sleeping characters are scanned too (only the blanket, pillow and mattress are ignored). Fix everything it lists except intended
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
- Arms hang from the shoulder joint with no gap to the body. Arms move forward and back,
  never far out to the side: `armLimits` clamps sideways swing after every shot, so a raised
  arm (wave, arms up, reaching) goes up in front of the body and never leaves a gap at the
  shoulder or passes into the head.
- Swings go the natural way: a shovel or bat goes back over the head and then down, so it
  never sweeps through the thing it is about to hit.
- Feet stay on the ground while walking or running: `P()` lowers the hips by the leg swing.
- Sleeping: lie on the mattress with the head on the pillow, nothing inside the headboard,
  and `tuck(bed, character)` so the blanket covers the body, arms included. Room walls and
  windows are never hidden by `clearOccluders`.
- Rooms are shot from their open front, never through a side wall: no wall slab may stand
  between the camera and a character, even at the edge of the frame.
- A sleeping character gets a close shot of the face on the pillow (head tilted a little toward
  the camera), so the viewer can clearly see who is asleep.
- Running uses a moderate stride (legs about 37°), so a runner never looks like a squat.
- No two surfaces may sit in the same place (a sleeve flush with a blanket side, an arm
  inside a torso): it shows as a flickering dotted pattern.
- Legs move only when the character actually travels. Use `go()` for walking or running
  (the stride follows the distance covered) and `P()` with no walk pose when standing.
  Never animate a walk cycle in place.
- Faces are expressive and match the line: use the `EXPR` set in `lib.js` (happy, excited,
  scared, shocked, worried, sad, serious, angry, shout, creepy, …). Characters blink, and
  speaking characters move their mouth (`talk:speaking(t,start,end)`).

## Camera and pacing

- Camera near eye level: `frame` caps the tilt at 0.3 rad (about 17°). No top-down views.
  The only exception is a character asleep in bed (`maxPitch`), so the face on the pillow shows.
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
- Footsteps come from the animation: `node steps.js` writes one event per foot that lands
  (and per snowman hop) to `aud/steps.json`, and `audio3.py` places a footstep there, on
  wood indoors and snow outside. Never place footsteps on a hand-timed span: they must stop
  exactly when the character stops. Rerun `steps.js` after any change to movement.
- Sound effects are real recordings only (Kenney CC0 packs, Freesound CC0 via Openverse).
  No AI-generated or synthesized sound effects.
- Final loudness about −14 LUFS with no clipping (peak below −1 dBFS).
- Keep `CREDITS.md` up to date for every asset that needs credit.
