import { Question, type QuestionOption, type SerializedQuestion } from "./Question";
import type { AnswerGrade } from "./AnswerGrade";

export class MCQQuestion extends Question {
  private readonly choices: string[];
  private readonly correctChoiceIndex: number;

  public constructor(id: string, prompt: string, points: number, choices: string[], correctChoiceIndex: number) {
    super(id, prompt, points);
    this.choices = [...choices];
    this.correctChoiceIndex = correctChoiceIndex;
  }

  public getChoices(): string[] {
    return [...this.choices];
  }

  public getCorrectChoiceIndex(): number {
    return this.correctChoiceIndex;
  }

  public getOptions(): QuestionOption[] {
    return this.choices.map((label, index) => ({ value: String(index), label }));
  }

  public validate(): string | null {
    const base = this.validateBase();
    if (base !== null) return base;
    if (this.choices.length < 2) return "MCQ must have at least 2 choices";
    if (this.correctChoiceIndex < 0 || this.correctChoiceIndex >= this.choices.length) {
      return "MCQ must have exactly 1 valid correct answer";
    }
    return null;
  }

  public isManuallyGraded(): boolean {
    return false;
  }

  public grade(answer: string): AnswerGrade {
    const selected = Number(answer);
    const correct = answer.trim().length > 0 && selected === this.correctChoiceIndex;
    return { graded: true, pointsEarned: correct ? this.getPoints() : 0, status: "graded" };
  }

  public toRecord(): SerializedQuestion {
    return {
      type: "mcq",
      id: this.getId(),
      prompt: this.getPrompt(),
      points: this.getPoints(),
      choices: [...this.choices],
      correctChoiceIndex: this.correctChoiceIndex
    };
  }
}
