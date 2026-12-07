export interface WordItem {
  text: string;
  correctAudio: string;
  incorrectAudio: string;
  type: "target" | "distractor" | "filler";
  vowel: string;
  isMatch: boolean;
}

export interface TrialConfig {
  word: WordItem;
  isMatch: boolean;
}

export interface TrialResult {
  wordItem: WordItem;
  isMatch: boolean;
  presentedAudio: string;
  studentAnswer: string;
  isCorrect: boolean;
  listenCount: number;
  reactionTimeMs?: number;
  timeSpentMs?: number;
}

export interface SessionData {
  studentId: string;
  mode?: 'perception' | 'identification';
  date: string;
  results: TrialResult[];
  targetScore: number;
  targetTotal: number;
  totalTested: number;
  listAssigned?: 'A' | 'B';
}
