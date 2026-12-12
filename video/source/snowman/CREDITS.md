# Snowman recreation: credits and how to rebuild

- Voice: ai33.pro cloned voice "In This World" (clone_2766887), speed 1.05.
- Music: "Winter Reflections" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/). Put this credit in the post description.
- Sound effects (real recordings, no AI or synthesized sounds): Kenney "Impact Sounds" and "RPG Audio" packs (CC0); Freesound recordings via Openverse (CC0): blizzard wind, whooshes, heartbeat.

Rebuild: `node check.js` (collision check over every frame, must print `violations: 0`), `node render.js <frames dir>`, `python3 audio3.py`, then encode the frames with the mix in ffmpeg at 30 fps.
