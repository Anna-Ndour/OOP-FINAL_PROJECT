import { GradeResult, Question } from "./Question";

export class TrueFalseQuestion extends Question {
  private readonly correctAnswer: boolean | null;

  constructor(
    id: string,
    prompt: string,
    points: number,
    correctAnswer: boolean | null
  ) {
    super(id, prompt, points);
    this.correctAnswer = correctAnswer;
  }

  validate(): string | null {
    const baseError = this.validateBase();
    if (baseError !== null) {
      return baseError;
    }
    if (this.correctAnswer === null) {
      return "True/False question must have a predefined correct answer";
    }
    return null;
  }

  grade(studentAnswer: string): GradeResult {
    const normalized = studentAnswer.trim().toLowerCase();
    if (normalized !== "true" && normalized !== "false") {
      return { graded: true, pointsEarned: 0, status: "graded" };
    }
    const isCorrect = (normalized === "true") === this.correctAnswer;
    return {
      graded: true,
      pointsEarned: isCorrect ? this.points : 0,
      status: "graded",
    };
  }
}
