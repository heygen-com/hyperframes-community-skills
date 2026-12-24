# Checking the slot on a three-scene composition

Use your own local assets. A rehearsal needs no external service. The first and last takes remain inside a 17.8-second video. The middle has a silent gap from 6.6 to 12 seconds. At 30 fps the next cut is frame 360. The replacement belongs at frame 198. Count the gap as 162 frames.

Inside the existing root composition keep the picture and its audio together. Place one dedicated WAV on a free lane. This example assumes a measured duration of 4.937146 seconds. Use your file's measured duration.

```html
<video id="picture" class="clip" src="public/before.mp4"
  data-start="0" data-duration="17.8" data-track-index="0"
  data-has-audio="true" playsinline preload="auto"></video>
<audio id="replacement" class="clip" src="public/retake.wav"
  data-start="6.6" data-duration="4.937146" data-track-index="1"
  preload="auto"></audio>
```

A caption starting 0.56 seconds into this WAV starts at 7.16 seconds on the timeline. If the existing SRT already says 7.16, leave it alone. Check these invariants on the copy.

1. Only one audio element covers the retake. The video has no original dialogue during that interval.
2. The last audio sample falls before 12 seconds. A take longer than 5.4 seconds must leave the original edit untouched.
3. The original picture runs for 534 frames. Scrub frames 197, 198, 359 and 360. The picture changes at exactly the same cuts as the source.
4. Inspect the rendered mix as well as the timeline. Confirm that the opening and closing takes still play and that no voice is doubled.

If the original words are audible throughout the gap, stop. This exercise assumes a clean dialogue stem or silence in the source.
