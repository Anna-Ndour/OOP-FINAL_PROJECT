import { Question } from "./Question";
import type { AnswerGrade } from "./AnswerGrade";

export class ShortAnswerQuestion extends Question {
  private readonly expectedAnswer: string;

  public constructor(id: string, prompt: string, points: number, expectedAnswer: string) {
    super(id, prompt, points);
    this.expectedAnswer = expectedAnswer;
  }

  public validate(): string | null {
    const base = this.validateBase();
    if (base !== null) return base;
    if (this.expectedAnswer.trim().length === 0) {
      return "Short answer question must have a predefined correct answer";
    }
    return null;
  }

  public isManuallyGraded(): boolean {
    return false;
  }

  public grade(answer: string): AnswerGrade {
    const correct = answer.trim().toLowerCase() === this.expectedAnswer.trim().toLowerCase();
    return { graded: true, pointsEarned: correct ? this.getPoints() : 0, status: "graded" };
  }
}
