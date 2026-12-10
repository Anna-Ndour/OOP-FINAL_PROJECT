import { GradeResult, Question } from "./Question";

export class WrittenQuestion extends Question {
  constructor(id: string, prompt: string, points: number) {
    super(id, prompt, points);
  }

  validate(): string | null {
    return this.validateBase();
  }

  grade(_studentAnswer: string): GradeResult {
    return {
      graded: false,
      pointsEarned: 0,
      status: "awaiting_grade",
    };
  }
}
