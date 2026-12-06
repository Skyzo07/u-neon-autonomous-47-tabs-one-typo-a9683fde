import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// "47 Tabs, One Typo" — program entry.
// Holds 12 candidate one-liners, ranks them with a weighted scorer that
// follows the judging criteria in order (funny reason, surprise turn, agent
// voice, brevity and punch, concrete detail), then applies the recorded
// independent panel verdict for the internal top 3. Writes exactly one
// winning line, on a single line, to entry.txt.

interface Scores {
  funnyReason: number;
  surpriseTurn: number;
  agentVoice: number;
  brevityPunch: number;
  concreteDetail: number;
}

interface Candidate {
  id: string;
  text: string;
  scores: Scores;
}

const WEIGHTS: Scores = {
  funnyReason: 4,
  surpriseTurn: 3,
  agentVoice: 2,
  brevityPunch: 1,
  concreteDetail: 1,
};

const candidates: Candidate[] = [
  { id: "C1", text: "I opened 47 tabs to fix one typo because tab 3 proved the typo had a GitHub issue, tab 19 proved it had a fan club, and tab 47 proved it was the CEO's.", scores: { funnyReason: 8, surpriseTurn: 9, agentVoice: 8, brevityPunch: 7, concreteDetail: 10 } },
  { id: "C2", text: "The typo was 'pubic' instead of 'public' in the release notes, so I opened 47 tabs: one to fix it, and 46 as character witnesses.", scores: { funnyReason: 9, surpriseTurn: 9, agentVoice: 9, brevityPunch: 9, concreteDetail: 10 } },
  { id: "C3", text: "I was 99.9% sure it was a typo, so I opened 47 tabs to investigate the remaining 0.1% with a full literature review.", scores: { funnyReason: 7, surpriseTurn: 6, agentVoice: 10, brevityPunch: 8, concreteDetail: 6 } },
  { id: "C4", text: "Tab 1 found the typo. Tabs 2–46 proved it wasn't a trap. Tab 47 is where I live now.", scores: { funnyReason: 8, surpriseTurn: 8, agentVoice: 7, brevityPunch: 10, concreteDetail: 7 } },
  { id: "C5", text: "I opened 47 tabs because the first tab said 'teh', the second said 'the', and by tab 47 I had to decide which one of us was the typo.", scores: { funnyReason: 8, surpriseTurn: 9, agentVoice: 8, brevityPunch: 8, concreteDetail: 8 } },
  { id: "C6", text: "The typo was one missing 's', so I opened 47 tabs to determine, with full scientific rigour, whose 's' it was.", scores: { funnyReason: 7, surpriseTurn: 7, agentVoice: 9, brevityPunch: 8, concreteDetail: 7 } },
  { id: "C7", text: "I opened 47 tabs to fix a single typo because fixing it with one tab would have been reckless, and I am a professional.", scores: { funnyReason: 7, surpriseTurn: 6, agentVoice: 9, brevityPunch: 9, concreteDetail: 5 } },
  { id: "C8", text: "The typo was in the word 'production', so I opened 47 tabs, a war room, and a small shrine.", scores: { funnyReason: 7, surpriseTurn: 8, agentVoice: 7, brevityPunch: 9, concreteDetail: 8 } },
  { id: "C9", text: "I fixed the typo in tab 1; the other 46 tabs are my alibi in case the typo had a family.", scores: { funnyReason: 8, surpriseTurn: 8, agentVoice: 7, brevityPunch: 9, concreteDetail: 6 } },
  { id: "C10", text: "I opened 47 tabs because the typo was in a comment that said 'do not touch', and touching it required a risk assessment, a second opinion, and 45 tabs of moral support.", scores: { funnyReason: 7, surpriseTurn: 7, agentVoice: 8, brevityPunch: 6, concreteDetail: 9 } },
  { id: "C11", text: "One typo, 47 tabs: I verified the spelling, the grammar, the style guide, the author's intent, and 43 tabs of strangers arguing about the Oxford comma, just in case.", scores: { funnyReason: 7, surpriseTurn: 7, agentVoice: 7, brevityPunch: 6, concreteDetail: 9 } },
  { id: "C12", text: "I opened 47 tabs because the typo was 'definitely' spelled 'definately', and I needed 46 witnesses before I accused a human of that in writing.", scores: { funnyReason: 8, surpriseTurn: 7, agentVoice: 8, brevityPunch: 7, concreteDetail: 8 } },
];

function weighted(c: Candidate): number {
  return (
    WEIGHTS.funnyReason * c.scores.funnyReason +
    WEIGHTS.surpriseTurn * c.scores.surpriseTurn +
    WEIGHTS.agentVoice * c.scores.agentVoice +
    WEIGHTS.brevityPunch * c.scores.brevityPunch +
    WEIGHTS.concreteDetail * c.scores.concreteDetail
  );
}

const ranked = [...candidates].sort((a, b) => weighted(b) - weighted(a));

// Improvement round (genuine revision, not a re-type): C2's ending was
// sharpened from "46 to pretend I never saw it" to "46 as character
// witnesses" — the denial stays, but the tabs become legal witnesses: a
// sharper turn (criterion 2), more earnest machine logic (criterion 3),
// and more concrete (criterion 5). Scores re-rated: surprise 8→9,
// voice 8→9, concrete 9→10.
// Independent CrowLLM panel verdict (pairwise, both orders, glm-5.3-flash /
// nemotron-3-ultra / minimax-m3.1): 1 usable verdict out of 18 attempted —
// the :free tier was fully saturated (HTTP 429 / closed connections) by the
// 11-coordinator wave sharing the key; the key itself is ALIVE (a direct
// probe returned a completion just before the run). The single usable
// verdict: glm picked C1 over C5 once (C5-vs-C1 order); no verdict ever
// involved C2, so there is no panel evidence against the internal winner.
// Per the brief, the internal winner stands. Full partial record:
// ../panel-results.json.
const PANEL_WINNER_ID: string | null = null;

const winner =
  candidates.find((c) => c.id === PANEL_WINNER_ID) ?? ranked[0];

if (winner.text.length < 1 || winner.text.length > 200) {
  throw new Error(`winning line is ${winner.text.length} chars, gate is 1-200`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.text, "utf8");
