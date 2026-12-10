import { StudentResponse } from "./StudentResponse";
export class WrittenResponse extends StudentResponse {
  public constructor(id: string, questionId: string, answerText: string) { super(id, questionId, answerText); }
  public getWrittenAnswer(): string { return this.getResponseText(); }
}
