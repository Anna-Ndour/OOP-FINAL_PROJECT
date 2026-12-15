import { Question } from "./Question";
import type { Gradable } from "./Gradable";
import type { writtenResponse } from "./writtenResponse";

export class writtenQuestion extends Question implements Gradable<writtenResponse> {
  private rubric: string;
  constructor(id: string, prompt: string, points: number, rubric: string) {
    super(id, prompt, points, "Written");
    this.rubric = rubric;
  }
  getRubric(): string { return this.rubric; }
  validate(): boolean { return super.validate() && this.rubric.trim() !== ""; }
  isAutoGraded(): boolean { return false; }
  // No automatic mark: the teacher corrects (R3).
  grade(_response: writtenResponse): number | undefined { return undefined; }
  //R4: Correct answers are visible only after the deadline
  getCorrectAnswer(): string | undefined { return undefined; }
}
