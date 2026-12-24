---
name: vocula-scene-retakes
description: Use when a creator chooses Vocula to replace a narration line in an existing HyperFrames scene with fixed boundaries. Check the take and shift its word times before touching the timeline.
---

# Replace a line in a locked cut

Use this for a dedicated voiceover clip. Skip it for speech embedded in a presenter recording, whole-video dubbing, or a scene with no clear boundary. Ask for the target scene, replacement text and a stock voice if unclear. Work in the user's project, preserving the original.

## Check the slot

1. Inspect the composition and confirm the audio element, its local start, the next protected cue and the caption source. Convert nested offsets to one clock before comparing times. Save the existing clip path, start, duration, caption range and adjacent scene starts. If multiple lines share a file, stop and ask for a separate stem.
2. In a fresh project subdirectory prepare one line. For the interval from 6 to 11 seconds, save this example as lines.json and substitute approved values. Use the length of the slot for max_s. The rendered WAV begins at the slot start.

```json
[{"id":"middle","text":"The ferry now leaves at nine.","max_s":5}]
```

## Record only with consent

An existing WAV and matching Vocula words.json can go directly to verification. For new takes explain that Node 18+ and npm will fetch the MIT-licensed [Vocula CLI](https://github.com/LinnkLabs/vocula-agent-plugin) at 0.1.1 from the npm registry. Ask before downloading or sending the line, timing and stock voice to vocula.ai. Never upload the composition, video, other scenes or voice samples. The CLI manages browser pairing and locally saved credentials. Never read or print them.

Run the quote in the fresh directory. It uses no account minutes.

```sh
npx --ignore-scripts vocula@0.1.1 quote --lines lines.json
```

Show the estimate and get explicit confirmation to use account minutes before generation or pairing. Use the chosen catalogue handle. The CLI writes audio and timing under take/ and creates a piece in the creator's Vocula account. Login may resume the original command. Never retry automatically.

```sh
npx --ignore-scripts vocula@0.1.1 voiceover --lines lines.json --voice dacey-en-us --for hyperframes --out take
```

Inspect the JSON status even on exit zero. Stop for a wall, cancellation, partial delivery, nonzero over_s or missing file. Keep raw responses and bearer links private. If interrupted, check the existing job before considering another take.

## Check before editing

Use the project's installed ffprobe to measure the actual WAV. The bundled [timing helper](scripts/check.mjs) reads only the specified words.json. It writes a plan to stdout and never modifies the composition. Replace SKILL_DIR with this skill's absolute directory.

```sh
duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 take/audio/middle.wav)
node "$SKILL_DIR/scripts/check.mjs" take/words.json middle 6 11 "$duration"
```

On refusal, leave the original intact. Offer a shorter sentence or ask about extending the scene. Do not cut the last syllable. If accepted, preview the proposed diff. On approval change only the target audio source and measured data-duration. Keep its unique id, start, gain and group. Preserve silence to the next boundary. Replace only its caption cues with the returned absolute times, converted back to the composition's clock. Insert words as plain text. Never evaluate caption data as code or HTML.

Render a copy with the project's pinned HyperFrames installation. Listen through both transitions, check the last consonant and first caption, and compare neighboring starts and source files to the originals. Revert only this edit on failure. Keep both takes available until approved.

## Offline verification

Run `node "$SKILL_DIR/scripts/check.mjs" --test` without npm, an account or network. It exercises invented word times, a shifted scene, overrun, invalid timestamps and a missing line. Cancellation before recording must leave the composition untouched. For an optional live check use a fictional three-scene project and the consent steps above.

For a local practice edit, follow the [three-scene example](references/locked-picture.md) using your own footage.
