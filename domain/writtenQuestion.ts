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
  // Pas de note automatique : le professeur corrige.
  grade(_response: writtenResponse): number | undefined { return undefined; }
}
