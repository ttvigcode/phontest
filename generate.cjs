const fs = require('fs');

const targetAE = [
  { t: "Bat",  i: "Bet",   m: true },
  { t: "Bet",  i: "Bat",   m: true },
  { t: "Sat",  i: "Set",   m: false },
  { t: "Set",  i: "Sat",   m: false },
  { t: "Pack", i: "Peck",  m: true },
  { t: "Peck", i: "Pack",  m: true },
  { t: "Bad",  i: "Bed",   m: false },
  { t: "Bed",  i: "Bad",   m: false },
  { t: "Dad",  i: "Dead",  m: true },
  { t: "Dead", i: "Dad",   m: true },
  { t: "Tan",  i: "Ten",   m: false },
  { t: "Ten",  i: "Tan",   m: false },
  { t: "Pat",  i: "Pet",   m: true },
  { t: "Pet",  i: "Pat",   m: true },
  { t: "Mat",  i: "Met",   m: false },
  { t: "Met",  i: "Mat",   m: false },
  { t: "Sad",  i: "Said",  m: true },
  { t: "Said", i: "Sad",   m: true },
  { t: "Had",  i: "Head",  m: false },
  { t: "Head", i: "Had",   m: false },
  { t: "Bag",  i: "Beg",   m: true },
  { t: "Beg",  i: "Bag",   m: true },
  { t: "Land", i: "Lend",  m: false },
  { t: "Lend", i: "Land",  m: false },
  { t: "Pan",  i: "Pen",   m: true },
  { t: "Pen",  i: "Pan",   m: true },
  { t: "Man",  i: "Men",   m: false },
  { t: "Men",  i: "Man",   m: false },
  { t: "Ham",  i: "Hem",   m: true },
  { t: "Hem",  i: "Ham",   m: true }
];

const targetII = [
  { t: "Beat",  i: "Bit",   m: false },
  { t: "Bit",   i: "Beat",  m: false },
  { t: "Seat",  i: "Sit",   m: true },
  { t: "Sit",   i: "Seat",  m: true },
  { t: "Peek",  i: "Pick",  m: false },
  { t: "Pick",  i: "Peek",  m: false },
  { t: "Bead",  i: "Bid",   m: true },
  { t: "Bid",   i: "Bead",  m: true },
  { t: "Deed",  i: "Did",   m: false },
  { t: "Did",   i: "Deed",  m: false },
  { t: "Teen",  i: "Tin",   m: true },
  { t: "Tin",   i: "Teen",  m: true },
  { t: "Heat",  i: "Hit",   m: false },
  { t: "Hit",   i: "Heat",  m: false },
  { t: "Feet",  i: "Fit",   m: true },
  { t: "Fit",   i: "Feet",  m: true },
  { t: "Sheep", i: "Ship",  m: false },
  { t: "Ship",  i: "Sheep", m: false },
  { t: "Leap",  i: "Lip",   m: true },
  { t: "Lip",   i: "Leap",  m: true },
  { t: "Read",  i: "Rid",   m: false },
  { t: "Rid",   i: "Read",  m: false },
  { t: "Leave", i: "Live",  m: true },
  { t: "Live",  i: "Leave", m: true },
  { t: "Bean",  i: "Bin",   m: false },
  { t: "Bin",   i: "Bean",  m: false },
  { t: "Seen",  i: "Sin",   m: true },
  { t: "Sin",   i: "Seen",  m: true },
  { t: "Green", i: "Grin",  m: false },
  { t: "Grin",  i: "Green", m: false }
];

const distractors = [
  { t: "Look",  i: "Luke",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Luke",  i: "Look",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Pull",  i: "Pool",  m: false, v: "/ʊ/ vs /u/" },
  { t: "Pool",  i: "Pull",  m: false, v: "/ʊ/ vs /u/" },
  { t: "Full",  i: "Fool",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Fool",  i: "Full",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Hood",  i: "Who'd", m: false, v: "/ʊ/ vs /u/" },
  { t: "Who'd", i: "Hood",  m: false, v: "/ʊ/ vs /u/" },
  { t: "Foot",  i: "Food",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Food",  i: "Foot",  m: true,  v: "/ʊ/ vs /u/" },
  { t: "Rook",  i: "Ruck",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Ruck",  i: "Rook",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Book",  i: "Buck",  m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Buck",  i: "Book",  m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Took",  i: "Tuck",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Tuck",  i: "Took",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Stood", i: "Stud",  m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Stud",  i: "Stood", m: true,  v: "/ʊ/ vs /ʌ/" },
  { t: "Put",   i: "Putt",  m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Putt",  i: "Put",   m: false, v: "/ʊ/ vs /ʌ/" },
  { t: "Boot",  i: "But",   m: true,  v: "/u/ vs /ʌ/" },
  { t: "But",   i: "Boot",  m: true,  v: "/u/ vs /ʌ/" },
  { t: "Shoot", i: "Shut",  m: false, v: "/u/ vs /ʌ/" },
  { t: "Shut",  i: "Shoot", m: false, v: "/u/ vs /ʌ/" },
  { t: "Root",  i: "Rut",   m: true,  v: "/u/ vs /ʌ/" },
  { t: "Rut",   i: "Root",  m: true,  v: "/u/ vs /ʌ/" },
  { t: "Hoot",  i: "Hut",   m: false, v: "/u/ vs /ʌ/" },
  { t: "Hut",   i: "Hoot",  m: false, v: "/u/ vs /ʌ/" },
  { t: "Mood",  i: "Mud",   m: true,  v: "/u/ vs /ʌ/" },
  { t: "Mud",   i: "Mood",  m: true,  v: "/u/ vs /ʌ/" }
];

function shuffle(array) {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex != 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

shuffle(targetAE);
shuffle(targetII);
shuffle(distractors);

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

export const MAIN_TRIALS: WordItem[] = [
`;

for(let i=0; i<30; i++) {
  let block = [];
  block.push(`  { text: "${targetAE[i].t}", correctAudio: "${targetAE[i].t}", incorrectAudio: "${targetAE[i].i}", type: "target", vowel: "/æ/ vs /ɛ/", isMatch: ${targetAE[i].m} },`);
  block.push(`  { text: "${targetII[i].t}", correctAudio: "${targetII[i].t}", incorrectAudio: "${targetII[i].i}", type: "target", vowel: "/i/ vs /ɪ/", isMatch: ${targetII[i].m} },`);
  block.push(`  { text: "${distractors[i].t}", correctAudio: "${distractors[i].t}", incorrectAudio: "${distractors[i].i}", type: "distractor", vowel: "${distractors[i].v}", isMatch: ${distractors[i].m} }${i===29?'':','}`);
  
  shuffle(block);
  
  code += block.join("\n") + "\n";
}

code += `];\n`;

fs.writeFileSync('./src/constants.ts', code);
