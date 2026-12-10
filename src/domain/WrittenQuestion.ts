import { Question, type SerializedQuestion } from "./Question";
import type { AnswerGrade } from "./AnswerGrade";

export class WrittenQuestion extends Question {
  public constructor(id: string, prompt: string, points: number) {
    super(id, prompt, points);
  }

  public validate(): string | null {
    return this.validateBase();
  }

  public isManuallyGraded(): boolean {
    return true;
  }

  public grade(_answer: string, manualPoints?: number): AnswerGrade {
    if (manualPoints === undefined) {
      return { graded: false, pointsEarned: 0, status: "awaiting_grade" };
    }
    if (!Number.isFinite(manualPoints) || manualPoints < 0 || manualPoints > this.getPoints()) {
      throw new Error(`Manual grade must be between 0 and ${this.getPoints()}.`);
    }
    return { graded: true, pointsEarned: manualPoints, status: "graded" };
  }

  public toRecord(): SerializedQuestion {
    return {
      type: "written",
      id: this.getId(),
      prompt: this.getPrompt(),
      points: this.getPoints()
    };
  }
}
