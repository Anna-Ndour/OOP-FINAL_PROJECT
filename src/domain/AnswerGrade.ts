// Result of grading one answer. Shared by the question hierarchy and the services.
export interface AnswerGrade {
  readonly graded: boolean;
  readonly pointsEarned: number;
  readonly status: "graded" | "awaiting_grade";
}
