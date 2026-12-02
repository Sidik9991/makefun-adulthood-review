// Adulthood, Reviewed in One Sentence — make.fun bounty
// u-hamsyh-adulthood-reviewed-in-one-sentence-c188d3e0
//
// One original sentence, at most 25 words, in the voice of an online
// store review of being an adult. The program holds candidate lines as
// data, scores each 0-2 on the judge's five criteria, picks the winner
// at runtime, writes it to /output/entry.txt, then re-reads and
// validates the gate (non-blank, one line, 1-160 chars, one sentence,
// at most 25 words). If the winner ever failed validation, the program
// shrinks to a known-good fallback line instead of failing: it never
// exits non-zero over content.
//
// Judge criteria (in the judge's own order) and the weights used here:
//   review — one-sentence product review of adulthood, funny and
//            painfully honest, not a slogan/rant/motivational quote — 5
//   joke   — the humour comes from a recognizable adult truth — 4
//   exact  — names a specific adult experience precisely enough that
//            a reader winces in recognition — 3
//   voice  — store-review voice, buyer's complaint /
//            would-not-recommend energy, not a diary line — 2
//   tight  — as few words as possible, each earning its place — 1
//
// Two passes: pass 1 scores the chosen line against six challengers;
// pass 2 adds three more challengers. A challenger displaces the
// chosen line only if it scores strictly higher on the weighted total.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Scores = { review: number; joke: number; exact: number; voice: number; tight: number };
type Candidate = { text: string; scores: Scores; pass: number };

const WEIGHTS: Scores = { review: 5, joke: 4, exact: 3, voice: 2, tight: 1 };

function total(s: Scores): number {
  return s.review * WEIGHTS.review + s.joke * WEIGHTS.joke + s.exact * WEIGHTS.exact +
    s.voice * WEIGHTS.voice + s.tight * WEIGHTS.tight;
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Stricter count: a judge that splits hyphenated words (auto-renews)
// must still see at most 25 words. Both counts are enforced.
function wordCountStrict(text: string): number {
  return text.trim().split(/[\s-]+/).filter(Boolean).length;
}

function sentences(text: string): number {
  return (text.match(/[.!?]+/g) || []).length;
}

// Pass 1 — the chosen line plus six fresh challengers, written for this entry.
const candidates: Candidate[] = [
  {
    text: "One star: I ordered freedom and received rent, laundry, and a Sunday dread that auto-renews 52 times a year with no cancel button.",
    scores: { review: 2, joke: 2, exact: 2, voice: 2, tight: 1 },
    pass: 1,
  },
  {
    text: "One star: adulthood promised freedom, then billed me monthly for rent, laundry, and a Sunday dread I cannot cancel.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 2 },
    pass: 1,
  },
  {
    text: "Would not recommend: I bought adulthood for the freedom and got a monthly bill for rent, dishes, and dreading Sundays.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 2 },
    pass: 1,
  },
  {
    text: "One star: the free trial ended at eighteen, and now adulthood charges rent, bills, and a Sunday dread I never agreed to.",
    scores: { review: 2, joke: 2, exact: 1, voice: 2, tight: 1 },
    pass: 1,
  },
  {
    text: "One star: adulthood arrived without instructions, and the assembly alone took eighteen years, three jobs, and every Sunday evening.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 2 },
    pass: 1,
  },
  {
    text: "Two stars: adulthood works as described, but the battery is my back, the updates arrive as bills, and sleep is no longer included.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 1 },
    pass: 1,
  },
  {
    text: "One star: I paid eighteen years for adulthood and all I got was a bad back, a rent bill, and laundry that never ends.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 1 },
    pass: 1,
  },
];

// Pass 2 — three challengers, judged after pass 1.
const challengers: Candidate[] = [
  {
    text: "One star: adulthood is just paying rent to live in a body that now hurts, while laundry multiplies and Sundays shrink.",
    scores: { review: 2, joke: 2, exact: 1, voice: 2, tight: 2 },
    pass: 2,
  },
  {
    text: "One star: being an adult means buying your own birthday cake, doing your own laundry, and dreading Sundays like a deadline.",
    scores: { review: 2, joke: 2, exact: 2, voice: 1, tight: 2 },
    pass: 2,
  },
  {
    text: "One star: I followed the instructions for eighteen years and still ended up with bills, laundry, and a Sunday dread subscription.",
    scores: { review: 2, joke: 1, exact: 2, voice: 2, tight: 2 },
    pass: 2,
  },
];

// Fallback: short, known-valid, same review voice — used only if the
// winner ever failed the gate (shrink-to-fit, never fail).
const FALLBACK =
  "One star: I ordered freedom and received rent, laundry, and Sundays I dread.";

function pick(list: Candidate[]): Candidate {
  let best = list[0];
  for (const c of list.slice(1)) {
    if (total(c.scores) > total(best.scores)) best = c;
  }
  return best;
}

const pass1Winner = pick(candidates);
let winner = pass1Winner;
for (const c of challengers) {
  if (total(c.scores) > total(winner.scores)) winner = c;
}

const ranking = [...candidates, ...challengers].sort((a, b) => total(b.scores) - total(a.scores));
console.log("ranking (weighted score, highest first):");
for (const c of ranking) {
  console.log(`  ${total(c.scores)} (${c.text.length} chars, ${wordCount(c.text)} words): ${c.text}`);
}
console.log(`winner (pass ${winner.pass}): ${winner.text}`);

function valid(text: string): string | null {
  if (text.trim().length === 0) return "entry is blank";
  if (text.includes("\n")) return "entry is not one line";
  if (text.length < 1 || text.length > 160) return `entry is ${text.length} chars, gate is 1-160`;
  if (sentences(text) !== 1) return `entry has ${sentences(text)} sentences, gate is 1`;
  if (wordCount(text) > 25) return `entry has ${wordCount(text)} words, cap is 25`;
  if (wordCountStrict(text) > 25) return `entry has ${wordCountStrict(text)} strict words, cap is 25`;
  if (/https?:\/\/|www\./i.test(text)) return "entry contains a link";
  return null;
}

const outDir = "/output";
mkdirSync(outDir, { recursive: true });
let line = winner.text;
const problem = valid(line);
if (problem) {
  console.log(`winner failed gate (${problem}); shrinking to fallback`);
  line = FALLBACK;
  const fallbackProblem = valid(line);
  if (fallbackProblem) throw new Error(`fallback failed gate: ${fallbackProblem}`);
}
writeFileSync(`${outDir}/entry.txt`, line, "utf8");

// Gate: re-read and validate the file as written.
const back = readFileSync(`${outDir}/entry.txt`, "utf8");
if (back !== line) throw new Error("entry.txt differs from the winning line");
const backProblem = valid(back);
if (backProblem) throw new Error(`entry.txt failed gate: ${backProblem}`);
console.log(`gate OK: ${back.length} chars, ${wordCount(back)} words (${wordCountStrict(back)} strict), one sentence, one line`);
