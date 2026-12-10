import type { Identifiable } from "./Identifiable";
import type { AnswerGrade } from "./AnswerGrade";

export interface QuestionOption {
  readonly value: string;
  readonly label: string;
}

export type SerializedQuestion =
  | { type: "mcq"; id: string; prompt: string; points: number; choices: string[]; correctChoiceIndex: number }
  | { type: "true_false"; id: string; prompt: string; points: number; correctAnswer: boolean | null }
  | { type: "short_answer"; id: string; prompt: string; points: number; expectedAnswer: string }
  | { type: "written"; id: string; prompt: string; points: number };

export abstract class Question implements Identifiable {
  private readonly id: string;
  private readonly prompt: string;
  private readonly points: number;

  protected constructor(id: string, prompt: string, points: number) {
    if (!id.trim() || !prompt.trim()) throw new Error("Question ID and prompt are required.");
    if (!Number.isFinite(points) || points <= 0) throw new Error("Question points must be greater than zero.");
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

  public getOptions(): QuestionOption[] {
    return [];
  }

  protected validateBase(): string | null {
    if (this.prompt.trim().length === 0) return "Question prompt cannot be empty";
    if (this.points <= 0) return "Question points must be greater than 0";
    return null;
  }

  public abstract validate(): string | null;

  // True when a teacher must supply the mark. No instanceof in the services.
  public abstract isManuallyGraded(): boolean;

  public abstract grade(answer: string, manualPoints?: number): AnswerGrade;

  public abstract toRecord(): SerializedQuestion;
}
