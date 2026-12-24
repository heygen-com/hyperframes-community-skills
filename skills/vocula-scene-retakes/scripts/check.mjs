// Local rehearsal and caption placement. No network or writes.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

function plan(data, id, start, end, duration) {
  if (!id || ![start, end, duration].every(Number.isFinite) || start < 0 ||
      end <= start || duration <= 0) throw Error("Invalid scene timing");
  const matches = data.lines.filter(line => line.id === id);
  if (matches.length !== 1 || !matches[0].words?.length) throw Error("Missing or ambiguous line");
  const line = matches[0];
  if (!Number.isFinite(line.duration_s) || Math.abs(line.duration_s - duration) > 0.025)
    throw Error("WAV and word file disagree");
  if (start + duration > end + 1e-8) throw Error("Take exceeds slot. Keep the original.");
  let previous = 0;
  const shift = t => Number((start + t).toFixed(6));
  const words = line.words.map(w => {
    if (typeof w.text !== "string" || !w.text.trim() || !Number.isFinite(w.start) ||
        !Number.isFinite(w.end) || w.start < previous || w.start >= w.end ||
        w.end > duration + 0.001) throw Error("Invalid word timing");
    previous = w.end;
    return { text: w.text, start: shift(w.start), end: shift(Math.min(w.end, duration)) };
  });
  return { id, start, end: shift(duration), duration, words };
}

const [file, id, ...times] = process.argv.slice(2);
if (file === "--test") {
  const line = { id: "middle", duration_s: 3, words: [{ text: "Nine", start: 1, end: 2 }] };
  const check = (data, end = 11) => plan({ lines: data }, "middle", 6, end, 3);
  assert.deepEqual(check([line]).words, [{ text: "Nine", start: 7, end: 8 }]);
  assert.equal(check([line], 9).end, 9);
  assert.throws(() => check([line], 8), /exceeds/);
  assert.throws(() => check([]), /Missing/);
  assert.throws(() => check([line, line]), /ambiguous/);
  assert.throws(() => check([{ ...line, words: [{ text: "x", start: -1, end: 2 }] }]), /Invalid/);
  console.log("Six offline timing checks passed");
} else {
  try {
    if (times.length !== 3 || times.some(t => !t.trim())) throw Error("Expected words.json id start end duration");
    console.log(JSON.stringify(plan(JSON.parse(readFileSync(file, "utf8")), id, ...times.map(Number))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
