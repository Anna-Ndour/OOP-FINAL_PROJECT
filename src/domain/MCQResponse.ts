import { StudentResponse } from "./StudentResponse";

export class MCQResponse extends StudentResponse {
  private readonly selectedOptionId: string;

  public constructor(id: string, questionId: string, selectedOptionId: string) {
    super(id, questionId, selectedOptionId);
    if (!selectedOptionId.trim()) throw new Error("An option must be selected.");
    this.selectedOptionId = selectedOptionId;
  }

  public getSelectedOptionId(): string {
    return this.selectedOptionId;
  }
}
