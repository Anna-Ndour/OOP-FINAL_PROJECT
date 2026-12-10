import { StudentResponse } from "./StudentResponse";

export type SubmitResult =
    | { ok: true; submittedAt: Date }
    | { ok: false; reason: string };

export class QuizAttempt {
    private readonly attemptID: number;
    private readonly studentID: string;
    private readonly quizID: string;
    private readonly startDate: Date;
    private readonly deadline: Date;
    private readonly responses: StudentResponse[];
    private submitDate: Date | null;
    private totalScore: number;

    constructor(
        attemptID: number,
        studentID: string,
        quizID: string,
        startDate: Date,
        deadline: Date
    ) {
        this.attemptID = attemptID;
        this.studentID = studentID;
        this.quizID = quizID;
        this.startDate = startDate;
        this.deadline = deadline;
        this.responses = [];
        this.submitDate = null;
        this.totalScore = 0;
    }

    // Required by Repository<T>, so the attempt can be saved in storage/.
    getId(): string {
        return `ATTEMPT-${this.attemptID}`;
    }

    getStudentID(): string {
        return this.studentID;
    }

    getQuizID(): string {
        return this.quizID;
    }

    getStartDate(): Date {
        return this.startDate;
    }

    getDeadline(): Date {
        return this.deadline;
    }

    getSubmitDate(): Date | null {
        return this.submitDate;
    }

    getResponses(): StudentResponse[] {
        return [...this.responses];
    }

    getTotalScore(): number {
        return this.totalScore;
    }

    isBeforeDeadline(today: Date): boolean {
        return today < this.deadline;
    }

    addResponse(response: StudentResponse): boolean {
        // Rule 1: after submission the attempt is closed, no answer can be added.
        if (this.submitDate !== null) {
            return false;
        }
        this.responses.push(response);
        return true;
    }

    // Rule 1 (R1): "The submission of quizzes before the deadline is mandatory."
    // Enforced here, inside the class that owns submitDate and deadline (P1).
    // A refusal is a { ok: false, reason }, never an exception (teacher's rule).
    submit(today: Date): SubmitResult {
        if (today >= this.deadline) {
            return { ok: false, reason: "The quiz submission deadline has passed." };
        }
        this.submitDate = today;
        return { ok: true, submittedAt: today };
    }

    // Rule 3 (R3): "Written waits for the teacher's correction."
    // Only answers whose grade is finished count; a written answer stays at 0.
    calculateTotalScore(): number {
        let total = 0;
        for (const response of this.responses) {
            if (response.isGraded()) {
                total += response.getAwardedPoints();
            }
        }
        this.totalScore = total;
        return total;
    }
}
