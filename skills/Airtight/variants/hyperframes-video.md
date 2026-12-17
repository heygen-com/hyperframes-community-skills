# Variant: HyperFrames video

For programmatic video built as HTML + CSS + GSAP and rendered with HyperFrames and FFmpeg (vertical shorts, launch films, explainers). Initialise with `--variant hyperframes-video --require-run`. Also load the installed `hyperframes` skills (`hyperframes`, `hyperframes-core`, `hyperframes-cli`); this variant adds the team structure on top of them and does not replace them.

## Role mapping

| Role | Does |
| :--- | :--- |
| `architect` | Script and creative direction: a hook that works in the first 3 seconds, per-scene timings, voice-over text, palette, type, safe zones. `criteria.md` lists measurable checks (duration, resolution, text per scene, hook beat at 0 to 1.5 s). |
| `scout` | Logos, fonts (`.woff2`), screenshots, facts, reference footage into `assets/`; user confirms before use. |
| `maker` | The visual layer: `index.html` + sub-compositions, CSS, seek-safe GSAP timelines, `data-*` timing attributes. Never renders. |
| `specialist` | The audio layer: local neural TTS and SFX, normalised into `assets/audio/` with exact per-clip durations. |
| `runner` | `npx hyperframes check`, `snapshot`, render, FFmpeg mux/export, `ffprobe` verification, all via `airtight run`. |
| `goldfish` | Audits script, the 0 to 1.5 s hook snapshot, key-frame snapshots, and the final `.mp4` with sound. Must actually view frames and listen or inspect audio, not just read HTML. |
| `enforcer` | Sanctions banned TTS, skipped hook gate, unconfirmed assets, leftover render temp dirs. |
| `wildcard` | Subtitle timing tables, asset inventory, caption text files. |

## Specialist: audio rules

- **Banned:** `pyttsx3`, Windows SAPI, `edge-tts` as default. Any robotic or sped-up voice is a strike.
- **Use local neural models:** F5-TTS, CosyVoice 2, XTTS-v2, Kokoro, Chatterbox, Fish Speech; SFX with AudioLDM2 or Stable Audio. Apply CPU/RAM offload if VRAM is short.
- **Natural speed:** `atempo = 1.0`. If the script is too long, shorten the script, never accelerate the voice.
- **Normalise:** `loudnorm=I=-14:TP=-1.5:LRA=11`. Do not low-pass at 12 kHz (introduces an audible artefact).
- Report model name, device, sample rate and exact duration of each clip. The runner checks them with `ffprobe`.

## Gates specific to video

1. **Hook first.** Before full voice-over or a full render: `maker` builds only 0 to 1.5 s, `runner` snapshots it, a fresh goldfish judges it (does it stop the scroll? is text legible and inside safe zones?). Only then continue.
2. `npx hyperframes check` must report 0 errors.
3. Final goldfish gets: the `.mp4`, key-frame snapshots, the script, and `criteria.md`. It checks sync between voice and scenes, text overlap, safe zones, contrast, audible artefacts, loudness.

## Bans (STRIKE & REJECT)

- Robotic or accelerated TTS (above).
- Rendering or exporting by anyone but `runner`.
- Using brand assets that the user flagged as unusable (record those in `criteria.md`).
- Fonts or assets referenced from outside `./` instead of local copies.

## Extending beyond HyperFrames

Keep the same mapping for other motion/video stacks (Remotion, After Effects scripting, Blender): swap the `maker` toolchain and `runner` commands, keep the hook gate and the audio rules.
