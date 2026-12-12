export type Role = 'Teacher' | 'Student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  matricule?: string;
}

export interface Option {
  id: string;
  label: string;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  number: number;
  prompt: string;
  points: number;
  format: 'MCQ' | 'Written';
  rubric: string | null;
  options: Option[];
}

export interface Quiz {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  instructions: string;
  passingScore: number;
  timeLimitMinutes: number | null;
  deadline: string;
  published: boolean;
  totalPoints: number;
  questionCount: number;
  questions: Question[];
  attemptId?: string | null;
  submitted?: boolean;
}

export interface ResponseItem {
  questionId: string;
  selectedOptionId: string | null;
  answerText: string | null;
  awardedPoints: number | null;
  graded: boolean;
}

export interface Attempt {
  id: string;
  quizId: string;
  studentId: string;
  quizTitle: string;
  submitted: boolean;
  submittedAt: string | null;
  startedAt: string | null;
  totalPoints: number;
  passingScore: number;
  timeLimitMinutes: number | null;
  score: number | null;
  pending: number;
  released: boolean;
  studentName?: string;
  responses: ResponseItem[];
  questions: Question[];
}

export interface TeacherOverview {
  quizCount: number;
  publishedCount: number;
  draftCount: number;
  submissionCount: number;
  pendingCount: number;
  activity: Array<{ attemptId: string; student: string; quiz: string; submitted: boolean; at: string }>;
  performance: Array<{ id: string; title: string; published: boolean; submissions: number; average: number | null; totalPoints: number }>;
}

export interface QuizResult {
  quiz: Quiz;
  submissions: number;
  average: number;
  passRate: number;
  passMark: number;
  totalPoints: number;
  perQuestion: Array<{ id: string; prompt: string; points: number; format: string; average: number | null; gradedCount: number }>;
}
