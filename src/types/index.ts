export interface AnalysisResult {
  matchScore: number;
  summary: string;
  missingSkills: string[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  resumeImprovements: string[];
  interviewRiskAreas: string[];
  topActions: string[];
}

export interface ResumeInfo {
  id: string;
  filename: string;
  content: string;
}

export interface AnalysisWithResume {
  id: string;
  matchScore: number;
  summary: string;
  missingSkills: string[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  resumeImprovements: string[];
  interviewRiskAreas: string[];
  topActions: string[];
  jobTitle: string | null;
  company: string | null;
  createdAt: Date;
  resume: ResumeInfo;
}

export interface MessageWithRole {
  id: string;
  role: string;
  content: string;
  createdAt: Date;
}

export interface QuizQuestionData {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  userAnswer: number | null;
  correct: boolean | null;
}

export interface QuizSessionData {
  id: string;
  score: number;
  total: number;
  completed: boolean;
  questions: QuizQuestionData[];
}
