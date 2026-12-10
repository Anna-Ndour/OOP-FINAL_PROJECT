import { Question } from "./Question";
import type { StudentResponse } from "./StudentResponse";

export class ObjectiveQuestion extends Question {
  private readonly correctAnswer: string;

  public constructor(
    id: string,
    prompt: string,
    points: number,
    correctAnswer: string
  ) {
    super(id, prompt, points);
    if (!correctAnswer.trim()) throw new Error("Correct answer cannot be empty.");
    this.correctAnswer = correctAnswer;
  }

  public isManuallyGraded(): boolean {
    return false;
  }

  public grade(response: StudentResponse): number {
    return response.getResponseText().trim().toLowerCase() === this.correctAnswer.trim().toLowerCase()
      ? this.getPoints()
      : 0;
  }
}
