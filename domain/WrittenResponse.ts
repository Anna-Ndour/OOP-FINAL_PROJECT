import { studentResponse } from "./studentResponse";

export class writtenResponse extends studentResponse {
  private answerText: string;
  constructor(questionId: string, answerText: string) {
    super(questionId);
    this.answerText = answerText;
  }
  getAnswerText(): string { return this.answerText; }
}
