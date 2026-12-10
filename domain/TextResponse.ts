import { StudentResponse } from "./StudentResponse";

// One concrete response for any answer typed in the UI (index, true/false, text).
export class TextResponse extends StudentResponse {
    constructor(responseID: number, answer: string) {
        super(responseID, answer);
    }
}
