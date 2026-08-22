export type SubjectType = 'english' | 'maths' | 'hindi' | 'all' | 'discipline';

export type AngerSetting = 'disciplined' | 'strict' | 'extra_angry';

export interface ChalkboardData {
  title: string;
  formulaOrRule?: string;
  steps?: string[];
  commonMistake?: string;
  keyTakeaway?: string;
  definitions?: string[];
  keyFormulas?: string[];
  derivationsOrRules?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'teacher';
  text: string;
  timestamp: string;
  chalkboard?: ChalkboardData;
  angerLevel?: number; // 0 - 100
  mood?: 'teaching' | 'strict' | 'furious' | 'proud' | 'motivational';
  subject?: SubjectType | string;
  followupQuestion?: string;
  isAudioPlaying?: boolean;
}

export interface VivaQuestion {
  question: string;
  subject: SubjectType;
  topic: string;
  expectedKeyPoints: string[];
  standardAnswer: string;
  timeLimitSeconds: number;
  teacherIntro: string;
}

export interface EvaluationResult {
  marksOutOf10: number;
  isCorrect: boolean;
  speechFeedback: string;
  detailedCorrection: string;
  correctAnswer: string;
  chalkboardTips: string[];
  angerLevel: number;
  verdict: 'Excellent' | 'Satisfactory' | 'Needs Revision' | 'Disaster';
}

export interface PracticeProblem {
  problem: string;
  hint: string;
  solution: string;
  difficulty: 'Easy' | 'Moderate' | 'Advanced';
}

export interface ChapterLesson {
  topic: string;
  subject: SubjectType;
  speechIntro: string;
  chalkboardBoard: {
    title: string;
    definitions: string[];
    keyFormulas: string[];
    derivationsOrRules: string[];
  };
  practiceProblems: PracticeProblem[];
  commonExamTraps: string[];
  sahiBaatGyaan: string;
}

export interface RealityCheck {
  quote: string;
  brutalTruth: string;
  actionRules: string[];
  punchline: string;
  angerLevel: number;
}

export interface StudentStats {
  questionsAttempted: number;
  correctAnswers: number;
  totalScore: number;
  scoldingsCount: number;
  shabashCount: number;
  streakDays: number;
  masteredTopics: string[];
}
