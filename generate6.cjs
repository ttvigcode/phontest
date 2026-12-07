const fs = require('fs');

const originalAE = [
  { t: "Bat",  i: "Bet",   m: true },
  { t: "Sat",  i: "Set",   m: false },
  { t: "Pack", i: "Peck",  m: true },
  { t: "Bad",  i: "Bed",   m: false },
  { t: "Dad",  i: "Dead",  m: true },
  { t: "Tan",  i: "Ten",   m: false },
  { t: "Pat",  i: "Pet",   m: true },
  { t: "Mat",  i: "Met",   m: false },
  { t: "Sad",  i: "Said",  m: true },
  { t: "Had",  i: "Head",  m: false },
  { t: "Bag",  i: "Beg",   m: true },
  { t: "Land", i: "Lend",  m: false },
  { t: "Pan",  i: "Pen",   m: true },
  { t: "Man",  i: "Men",   m: false },
  { t: "Ham",  i: "Hem",   m: true }
];

const newAE = [
  { t: "Bet",  i: "Bat",   m: false },
  { t: "Set",  i: "Sat",   m: true },
  { t: "Peck", i: "Pack",  m: false },
  { t: "Bed",  i: "Bad",   m: true },
  { t: "Dead", i: "Dad",   m: false },
  { t: "Ten",  i: "Tan",   m: true },
  { t: "Pet",  i: "Pat",   m: false },
  { t: "Met",  i: "Mat",   m: true },
  { t: "Said", i: "Sad",   m: false },
  { t: "Head", i: "Had",   m: true },
  { t: "Beg",  i: "Bag",   m: false },
  { t: "Lend", i: "Land",  m: true },
  { t: "Pen",  i: "Pan",   m: false },
  { t: "Men",  i: "Man",   m: true },
  { t: "Hem",  i: "Ham",   m: false }
];

const originalII = [
  { t: "Beat",  i: "Bit",   m: false },
  { t: "Seat",  i: "Sit",   m: true },
  { t: "Peek",  i: "Pick",  m: false },
  { t: "Bead",  i: "Bid",   m: true },
  { t: "Deed",  i: "Did",   m: false },
  { t: "Teen",  i: "Tin",   m: true },
  { t: "Heat",  i: "Hit",   m: false },
  { t: "Feet",  i: "Fit",   m: true },
  { t: "Sheep", i: "Ship",  m: false },
  { t: "Leap",  i: "Lip",   m: true },
  { t: "Read",  i: "Rid",   m: false },
  { t: "Leave", i: "Live",  m: true },
  { t: "Bean",  i: "Bin",   m: false },
  { t: "Seen",  i: "Sin",   m: true },
  { t: "Green", i: "Grin",  m: false }
];

const newII = [
  { t: "Bit",   i: "Beat",  m: true },
  { t: "Sit",   i: "Seat",  m: false },
  { t: "Pick",  i: "Peek",  m: true },
  { t: "Bid",   i: "Bead",  m: false },
  { t: "Did",   i: "Deed",  m: true },
  { t: "Tin",   i: "Teen",  m: false },
  { t: "Hit",   i: "Heat",  m: true },
  { t: "Fit",   i: "Feet",  m: false },
  { t: "Ship",  i: "Sheep", m: true },
  { t: "Lip",   i: "Leap",  m: false },
  { t: "Rid",   i: "Read",  m: true },
  { t: "Live",  i: "Leave", m: false },
  { t: "Bin",   i: "Bean",  m: true },
  { t: "Sin",   i: "Seen",  m: false },
  { t: "Grin",  i: "Green", m: true }
];

const originalD = [
  { t: "Look",  i: "Luke",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Pull",  i: "Pool",  m: false, v: "/ʊ/ vs /u/" },
  { t: "Full",  i: "Fool",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Hood",  i: "Who'd", m: false, v: "/ʊ/ vs /u/" },
  { t: "Foot",  i: "Food",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Rook",  i: "Ruck",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Book",  i: "Buck",  m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Took",  i: "Tuck",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Stood", i: "Stud",  m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Put",   i: "Putt",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Boot",  i: "But",   m: true,  v: "/u/ vs /ʌ/" },
  { t: "Shoot", i: "Shut",  m: false, v: "/u/ vs /ʌ/" },
  { t: "Root",  i: "Rut",   m: true,  v: "/u/ vs /ʌ/" },
  { t: "Hoot",  i: "Hut",   m: false, v: "/u/ vs /ʌ/" },
  { t: "Mood",  i: "Mud",   m: true,  v: "/u/ vs /ʌ/" }
];

const newD = [
  { t: "Luke",  i: "Look",  m: false,  v: "/ʊ/ vs /u/" },
  { t: "Pool",  i: "Pull",  m: true, v: "/ʊ/ vs /u/" },
  { t: "Fool",  i: "Full",  m: false,  v: "/ʊ/ vs /u/" },
  { t: "Who'd", i: "Hood",  m: true, v: "/ʊ/ vs /u/" },
  { t: "Food",  i: "Foot",  m: false,  v: "/ʊ/ vs /u/" },
  { t: "Ruck",  i: "Rook",  m: true, v: "/ʊ/ vs /ʌ/" },
  { t: "Buck",  i: "Book",  m: false,  v: "/ʊ/ vs /ʌ/" },
  { t: "Tuck",  i: "Took",  m: true, v: "/ʊ/ vs /ʌ/" },
  { t: "Stud",  i: "Stood", m: false,  v: "/ʊ/ vs /ʌ/" },
  { t: "Putt",  i: "Put",   m: true, v: "/ʊ/ vs /ʌ/" },
  { t: "But",   i: "Boot",  m: false,  v: "/u/ vs /ʌ/" },
  { t: "Shut",  i: "Shoot", m: true, v: "/u/ vs /ʌ/" },
  { t: "Rut",   i: "Root",  m: false,  v: "/u/ vs /ʌ/" },
  { t: "Hut",   i: "Hoot",  m: true, v: "/u/ vs /ʌ/" },
  { t: "Mud",   i: "Mood",  m: false,  v: "/u/ vs /ʌ/" }
];

const targetAE_all = [...originalAE, ...newAE];
const targetII_all = [...originalII, ...newII];
const distractors_all_PJT = [...originalD, ...newD];

const identDistractorPairs = [
  { t: "Cot", i: "Coat", v: "a vs ou" },
  { t: "Coat", i: "Count", v: "ou vs au" },
  { t: "Bot", i: "Boat", v: "a vs ou" },
  { t: "Boat", i: "Bout", v: "ou vs au" },
  { t: "Rot", i: "Rote", v: "a vs ou" },
  { t: "Rote", i: "Route", v: "ou vs au" },
  { t: "Hop", i: "Hope", v: "a vs ou" },
  { t: "Not", i: "Note", v: "a vs ou" },
  { t: "Pop", i: "Pope", v: "a vs ou" },
  { t: "Rob", i: "Robe", v: "a vs ou" },
  { t: "Cod", i: "Code", v: "a vs ou" },
  { t: "Lob", i: "Lobe", v: "a vs ou" },
  { t: "Rod", i: "Road", v: "a vs ou" },
  { t: "Pot", i: "Pout", v: "a vs au" },
  { t: "Load", i: "Loud", v: "ou vs au" }
];

const distractors_all_IDENT = identDistractorPairs.flatMap(p => [
  { t: p.t, i: p.i, v: p.v, m: true },
  { t: p.i, i: p.t, v: p.v, m: false }
]);

function shuffle(array) {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex != 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

shuffle(targetAE_all);
shuffle(targetII_all);
shuffle(distractors_all_PJT);
shuffle(distractors_all_IDENT);

let targetAE_all_ident = [...targetAE_all];
let targetII_all_ident = [...targetII_all];
shuffle(targetAE_all_ident);
shuffle(targetII_all_ident);

let code = `import { WordItem } from "./types";

export const AUDIO_URLS: Record<string, string> = {};

export const PRACTICE_TRIALS: WordItem[] = [
  { text: "Meat", correctAudio: "Meat", incorrectAudio: "Mitt", type: "target", vowel: "/i/ vs /ɪ/", isMatch: true },
  { text: "Soot", correctAudio: "Soot", incorrectAudio: "Suit", type: "distractor", vowel: "/ʊ/ vs /u/", isMatch: true },
  { text: "Vat", correctAudio: "Vat", incorrectAudio: "Vet", type: "target", vowel: "/æ/ vs /ɛ/", isMatch: false },
  
  { text: "Mitt", correctAudio: "Mitt", incorrectAudio: "Meat", type: "target", vowel: "/i/ vs /ɪ/", isMatch: false },
  { text: "Coot", correctAudio: "Coot", incorrectAudio: "Cut", type: "distractor", vowel: "/u/ vs /ʌ/", isMatch: false },
  { text: "Vet", correctAudio: "Vet", incorrectAudio: "Vat", type: "target", vowel: "/æ/ vs /ɛ/", isMatch: true }
];

export const MAIN_TRIALS_PJT: WordItem[] = [
`;

let allBlocksPJT = [];
for(let i=0; i<30; i++) {
  let block = [];
  block.push(`  { text: "${targetAE_all[i].t}", correctAudio: "${targetAE_all[i].t}", incorrectAudio: "${targetAE_all[i].i}", type: "target", vowel: "/æ/ vs /ɛ/", isMatch: ${targetAE_all[i].m} }`);
  block.push(`  { text: "${targetII_all[i].t}", correctAudio: "${targetII_all[i].t}", incorrectAudio: "${targetII_all[i].i}", type: "target", vowel: "/i/ vs /ɪ/", isMatch: ${targetII_all[i].m} }`);
  block.push(`  { text: "${distractors_all_PJT[i].t}", correctAudio: "${distractors_all_PJT[i].t}", incorrectAudio: "${distractors_all_PJT[i].i}", type: "distractor", vowel: "${distractors_all_PJT[i].v}", isMatch: ${distractors_all_PJT[i].m} }`);
  
  shuffle(block);
  allBlocksPJT.push(...block);
}

code += allBlocksPJT.join(",\n") + "\n";
code += `];\n\n`;

code += `export const MAIN_TRIALS_IDENTIFICATION: WordItem[] = [\n`;

let allBlocksIdent = [];
for(let i=0; i<30; i++) {
  let block = [];
  block.push(`  { text: "${targetAE_all_ident[i].t}", correctAudio: "${targetAE_all_ident[i].t}", incorrectAudio: "${targetAE_all_ident[i].i}", type: "target", vowel: "/æ/ vs /ɛ/", isMatch: ${targetAE_all_ident[i].m} }`);
  block.push(`  { text: "${targetII_all_ident[i].t}", correctAudio: "${targetII_all_ident[i].t}", incorrectAudio: "${targetII_all_ident[i].i}", type: "target", vowel: "/i/ vs /ɪ/", isMatch: ${targetII_all_ident[i].m} }`);
  block.push(`  { text: "${distractors_all_IDENT[i].t}", correctAudio: "${distractors_all_IDENT[i].t}", incorrectAudio: "${distractors_all_IDENT[i].i}", type: "distractor", vowel: "${distractors_all_IDENT[i].v}", isMatch: ${distractors_all_IDENT[i].m} }`);
  
  shuffle(block);
  allBlocksIdent.push(...block);
}

code += allBlocksIdent.join(",\n") + "\n";
code += `];\n`;

fs.writeFileSync('./src/constants.ts', code);
