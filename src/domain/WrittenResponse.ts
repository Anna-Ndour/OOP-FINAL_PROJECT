import { StudentResponse } from "./StudentResponse";

export class WrittenResponse extends StudentResponse {
  public constructor(id: string, questionId: string, answer: string) {
    super(id, questionId, answer);
  }

  public getWrittenAnswer(): string {
    return this.getResponseText();
  }

  protected getKind(): "text" | "written" {
    return "written";
  }
}
