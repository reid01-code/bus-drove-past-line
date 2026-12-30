import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The bus speaks for itself: one sentence, first person, from the vehicle
// that just sailed past the stop without braking — confession first, then
// the mirror, the bell and the timetable it hides behind.
const line: string =
  "I did see you waving at the curb, but my left mirror was fogged, somebody had just rung my bell twice for nobody, and I was three minutes behind a timetable with no mercy in it.";

function fail(message: string): never {
  throw new Error(message);
}

// Exactly one line: no embedded line breaks, no ragged edges.
if (line.includes("\n") || line.includes("\r") || line !== line.trim()) {
  fail("line must be a single trimmed line");
}
// Plain printable ASCII, single spaces, so it prints identically anywhere.
if (!/^[\x20-\x7E]+$/.test(line) || line.includes("  ")) {
  fail("line must be printable ASCII with single spaces");
}
// One sentence only: a single full stop, at the very end. The commas carry
// the excuse from confession to punchline without a second sentence.
if (!line.endsWith(".") || (line.match(/\./g) ?? []).length !== 1) {
  fail("line must be exactly one sentence ending in a period");
}
// Room for concrete everyday detail, tight enough to say in one breath.
const wordCount: number = line.split(" ").length;
if (wordCount < 25 || wordCount > 40) {
  fail(`word count ${wordCount} is outside 25..40`);
}
// Story beats in order: the bus confesses it saw the passenger, blames its
// fogged mirror, then the phantom bell-ringer, then lands on the merciless
// timetable it was chasing.
const beats: string[] = [
  "I did see you waving at the curb",
  "my left mirror was fogged",
  "rung my bell twice for nobody",
  "three minutes behind a timetable",
  "no mercy in it",
];
let cursor = -1;
for (const beat of beats) {
  const at = line.indexOf(beat, cursor + 1);
  if (at === -1) {
    fail(`missing or out-of-order beat: ${beat}`);
  }
  cursor = at;
}
// First-person bus throughout: the excuse never slips into passenger or
// narrator voice.
if (!line.startsWith("I did see you") || !line.includes("I was three minutes")) {
  fail("line must stay in the bus's own first-person voice");
}
// No stock filler: the joke has to be this mirror, this bell, this route,
// and no exclamation or question mark sneaking in a second sentence.
if (/[!?]|sorry|oops|my bad|did not see you|traffic/i.test(line)) {
  fail("line must not fall back on stock excuse filler");
}

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath: string = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");

// Read back and verify byte-for-byte before printing.
if (readFileSync(outPath, "utf8") !== line + "\n") {
  fail("entry.txt readback does not match the line");
}

console.log(line);
