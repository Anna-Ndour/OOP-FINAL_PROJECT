export interface GradeResult {
  readonly graded: boolean;
  readonly pointsEarned: number;
  readonly status: "graded" | "awaiting_grade";
}

export abstract class Question {
  protected readonly id: string;
  protected readonly prompt: string;
  protected readonly points: number;

  constructor(id: string, prompt: string, points: number) {
    this.id = id;
    this.prompt = prompt;
    this.points = points;
  }

  getId(): string {
    return this.id;
  }

  getPrompt(): string {
    return this.prompt;
  }

  getPoints(): number {
    return this.points;
  }

  protected validateBase(): string | null {
    if (this.prompt.trim().length === 0) {
      return "Question prompt cannot be empty";
    }
    if (this.points <= 0) {
      return "Question points must be greater than 0";
    }
    return null;
  }

  abstract validate(): string | null;

  abstract grade(studentAnswer: string): GradeResult;
}
