import type { Identifiable } from "./Identifiable";
import type { StudentResponse } from "./StudentResponse";

export abstract class Question implements Identifiable {
  private readonly id: string;
  private readonly prompt: string;
  private readonly points: number;

  protected constructor(id: string, prompt: string, points: number) {
    if (!id.trim() || !prompt.trim()) {
      throw new Error("Question ID and prompt are required.");
    }
    if (!Number.isFinite(points) || points <= 0) {
      throw new Error("Question points must be greater than zero.");
    }
    this.id = id;
    this.prompt = prompt;
    this.points = points;
  }

  public getId(): string {
    return this.id;
  }

  public getPrompt(): string {
    return this.prompt;
  }

  public getPoints(): number {
    return this.points;
  }

  public abstract isManuallyGraded(): boolean;

  public abstract grade(response: StudentResponse, manualPoints?: number): number | null;
}
