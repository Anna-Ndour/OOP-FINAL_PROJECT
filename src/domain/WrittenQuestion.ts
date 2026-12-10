import { Question } from "./Question";
import type { StudentResponse } from "./StudentResponse";
export class WrittenQuestion extends Question {
  public constructor(id: string, prompt: string, points: number) { super(id, prompt, points); }
  public isManuallyGraded(): boolean { return true; }
  public grade(_response: StudentResponse, manualPoints?: number): number | null {
    if (manualPoints === undefined) return null;
    if (!Number.isFinite(manualPoints) || manualPoints < 0 || manualPoints > this.getPoints()) throw new Error(`Manual grade must be between 0 and ${this.getPoints()}.`);
    return manualPoints;
  }
}
