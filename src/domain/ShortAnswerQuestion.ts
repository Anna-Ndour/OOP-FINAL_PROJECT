import { GradeResult, Question } from "./Question";

export class ShortAnswerQuestion extends Question {
  private readonly expectedAnswer: string;

  constructor(
    id: string,
    prompt: string,
    points: number,
    expectedAnswer: string
  ) {
    super(id, prompt, points);
    this.expectedAnswer = expectedAnswer;
  }

  validate(): string | null {
    const baseError = this.validateBase();
    if (baseError !== null) {
      return baseError;
    }
    if (this.expectedAnswer.trim().length === 0) {
      return "Short answer question must have a predefined correct answer";
    }
    return null;
  }

  grade(studentAnswer: string): GradeResult {
    const isCorrect =
      studentAnswer.trim().toLowerCase() ===
      this.expectedAnswer.trim().toLowerCase();
    return {
      graded: true,
      pointsEarned: isCorrect ? this.points : 0,
      status: "graded",
    };
  }
}
