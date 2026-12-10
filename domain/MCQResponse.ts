import { StudentResponse } from "./StudentResponse";

export class MCQResponse extends StudentResponse {
    private readonly selectedOptionID: number;

    constructor(responseID: number, selectedOptionID: number) {
        // Rule 2 (R2): the response text is the chosen index, which Member 1's
        // MCQQuestion.grade() reads to grade the MCQ automatically.
        super(responseID, String(selectedOptionID));
        this.selectedOptionID = selectedOptionID;
    }

    getSelectedOptionID(): number {
        return this.selectedOptionID;
    }
}
