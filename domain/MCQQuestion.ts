import { Question } from "./Question";
import type { Gradable } from "./Gradable";
import type { answerOption } from "./answerOption";
import type { MCQResponse } from "./MCQResponse";

export class MCQQuestion extends Question implements Gradable<MCQResponse> {
  private options: answerOption[];
  constructor(id: string, prompt: string, points: number, options: answerOption[]) {
    super(id, prompt, points, "MCQ");
    this.options = [...options];
  }
  getOptions(): answerOption[] { return [...this.options]; }
  validate(): boolean {
    const correct = this.options.filter((o) => o.isCorrectOption()).length;
    return super.validate() && this.options.length >= 2 && correct === 1;
  }
  isAutoGraded(): boolean { return true; }
  grade(response: MCQResponse): number | undefined {
    const chosen = this.options.find((o) => o.getId() === response.getSelectedOptionId());
    return chosen?.isCorrectOption() ? this.points : 0;
  }
  //R4: Correct answers are visible only after the deadline (Quiz checks the deadline)
  getCorrectAnswer(): string | undefined {
    return this.options.find((o) => o.isCorrectOption())?.getId();
  }
}
