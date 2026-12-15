import type { studentResponse } from "./studentResponse";

export abstract class Question {
  protected id: string;
  protected prompt: string;
  protected points: number;
  protected format: string;
  constructor(id: string, prompt: string, points: number, format: string) {
    this.id = id;
    this.prompt = prompt;
    this.points = points;
    this.format = format;
  }
  getId(): string { return this.id; }
  getPrompt(): string { return this.prompt; }
  getPoints(): number { return this.points; }
  getFormat(): string { return this.format; }
  validate(): boolean { return this.prompt.trim() !== "" && this.points > 0; }
  abstract isAutoGraded(): boolean;
  // Each subclass answers in its own way: no instanceof needed.
  abstract grade(response: studentResponse): number | undefined;
  //R4: Correct answers are visible only after the deadline
  abstract getCorrectAnswer(): string | undefined;
}
