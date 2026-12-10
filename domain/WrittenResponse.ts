import { StudentResponse } from "./StudentResponse";

export class WrittenResponse extends StudentResponse {
    private readonly writtenAnswer: string;

    constructor(responseID: number, writtenAnswer: string) {
        super(responseID, writtenAnswer);
        this.writtenAnswer = writtenAnswer;
    }

    getWrittenAnswer(): string {
        return this.writtenAnswer;
    }

    isCorrectionFinished(): boolean {
        return this.isGraded();
    }

    // Rule 3 (R3): "Written waits for the teacher's correction."
    // This is the only place where a written answer receives points.
    gradeByTeacher(points: number): void {
        this.recordGrade(points);
    }
}
