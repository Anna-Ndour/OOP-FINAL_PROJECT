import { Question, type QuestionOption, type SerializedQuestion } from "./Question";
import type { AnswerGrade } from "./AnswerGrade";

export class TrueFalseQuestion extends Question {
  private readonly correctAnswer: boolean | null;

  public constructor(id: string, prompt: string, points: number, correctAnswer: boolean | null) {
    super(id, prompt, points);
    this.correctAnswer = correctAnswer;
  }

  public getCorrectAnswer(): boolean | null {
    return this.correctAnswer;
  }

  public getOptions(): QuestionOption[] {
    return [
      { value: "true", label: "True" },
      { value: "false", label: "False" }
    ];
  }

  public validate(): string | null {
    const base = this.validateBase();
    if (base !== null) return base;
    if (this.correctAnswer === null) return "True/False question must have a predefined correct answer";
    return null;
  }

  public isManuallyGraded(): boolean {
    return false;
  }

  public grade(answer: string): AnswerGrade {
    const normalized = answer.trim().toLowerCase();
    if (normalized !== "true" && normalized !== "false") {
      return { graded: true, pointsEarned: 0, status: "graded" };
    }
    const correct = (normalized === "true") === this.correctAnswer;
    return { graded: true, pointsEarned: correct ? this.getPoints() : 0, status: "graded" };
  }

  public toRecord(): SerializedQuestion {
    return {
      type: "true_false",
      id: this.getId(),
      prompt: this.getPrompt(),
      points: this.getPoints(),
      correctAnswer: this.correctAnswer
    };
  }
}
