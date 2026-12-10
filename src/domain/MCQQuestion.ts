import { GradeResult, Question } from "./Question";

export class MCQQuestion extends Question {
  private readonly choices: string[];
  private readonly correctChoiceIndex: number;

  constructor(
    id: string,
    prompt: string,
    points: number,
    choices: string[],
    correctChoiceIndex: number
  ) {
    super(id, prompt, points);
    this.choices = [...choices];
    this.correctChoiceIndex = correctChoiceIndex;
  }

  getChoices(): string[] {
    return [...this.choices];
  }

  validate(): string | null {
    const baseError = this.validateBase();
    if (baseError !== null) {
      return baseError;
    }
    if (this.choices.length < 2) {
      return "MCQ must have at least 2 choices";
    }
    if (
      this.correctChoiceIndex < 0 ||
      this.correctChoiceIndex >= this.choices.length
    ) {
      return "MCQ must have exactly 1 valid correct answer";
    }
    return null;
  }

  grade(studentAnswer: string): GradeResult {
    const selectedIndex = Number(studentAnswer);
    const isCorrect =
      studentAnswer.trim().length > 0 &&
      selectedIndex === this.correctChoiceIndex;
    return {
      graded: true,
      pointsEarned: isCorrect ? this.points : 0,
      status: "graded",
    };
  }
}
