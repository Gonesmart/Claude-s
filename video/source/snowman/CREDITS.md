# Snowman recreation: credits and how to rebuild

- Voice: ai33.pro cloned voice "In This World" (clone_2766887), speed 1.05.
- Voice pitch: raised +2 semitones with ffmpeg rubberband (timings unchanged).
- Music: background track supplied by the channel owner (`music2/user_bg.mp3`, looped). No credit line needed for the post unless the track's own license asks for one.
- Sound effects (real recordings, no AI or synthesized sounds): Kenney "Impact Sounds" and "RPG Audio" packs (CC0); Freesound recordings via Openverse (CC0): blizzard wind, whooshes, heartbeat.

Rebuild: `node check.js` (collision, framing and occlusion check over every frame, must print `violations: 0`), `node render.js <frames dir>`, `python3 audio3.py`, then encode the frames with the mix in ffmpeg at 30 fps.
