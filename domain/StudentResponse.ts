import type { GradeResult } from "../Member1/src/domain/Question";

export abstract class StudentResponse {
    protected readonly responseID: number;
    protected readonly responseText: string;
    protected awardedPoints: number;
    protected graded: boolean;

    constructor(responseID: number, responseText: string) {
        this.responseID = responseID;
        this.responseText = responseText;
        this.awardedPoints = 0;
        this.graded = false;
    }

    getResponse(): string {
        return this.responseText;
    }

    getAwardedPoints(): number {
        return this.awardedPoints;
    }

    isGraded(): boolean {
        return this.graded;
    }

    // Rule 2 (R2): "MCQ are automatically graded after submission."
    // Rule 3 (R3): "Written waits for the teacher's correction."
    // grade() is polymorphic: a graded answer gets its points here, an answer
    // with graded=false (written) stays pending at 0 (R3).
    applyGrade(result: GradeResult): void {
        if (!result.graded) {
            return; // Rule 3: still waiting for the teacher
        }
        this.awardedPoints = result.pointsEarned; // Rule 2: automatic grade
        this.graded = true;
    }

    // Rule 3: called only by WrittenResponse.gradeByTeacher(), never by the
    // automatic grading path above.
    protected recordGrade(points: number): void {
        this.awardedPoints = points;
        this.graded = true;
    }
}
