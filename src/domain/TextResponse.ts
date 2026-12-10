import { StudentResponse } from "./StudentResponse";

export class TextResponse extends StudentResponse {
  public constructor(id: string, questionId: string, answer: string) {
    super(id, questionId, answer);
  }
}
