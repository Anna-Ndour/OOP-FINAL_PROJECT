import { studentResponse } from "./studentResponse";

export class MCQResponse extends studentResponse {
  private selectedOptionId: string;
  constructor(questionId: string, selectedOptionId: string) {
    super(questionId);
    this.selectedOptionId = selectedOptionId;
  }
  getSelectedOptionId(): string { return this.selectedOptionId; }
}
