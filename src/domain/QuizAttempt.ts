import type { Identifiable } from "./Identifiable";
import type { StudentResponse } from "./StudentResponse";
import type { GradingStatus } from "./GradingStatus";

export type SubmitResult =
  | { ok: true; submittedAt: Date }
  | { ok: false; reason: string };

export class QuizAttempt implements Identifiable {
  private readonly id: string;
  private readonly studentId: string;
  private readonly quizId: string;
  private readonly deadline: Date;
  private readonly responses: StudentResponse[];
  private submitDate: Date | null;

  public constructor(id: string, studentId: string, quizId: string, deadline: Date, responses: StudentResponse[]) {
    if (!id.trim() || !studentId.trim() || !quizId.trim()) {
      throw new Error("Attempt, student and quiz IDs are required.");
    }
    this.id = id;
    this.studentId = studentId;
    this.quizId = quizId;
    this.deadline = deadline;
    this.responses = responses;
    this.submitDate = null;
  }

  public getId(): string {
    return this.id;
  }

  public getStudentId(): string {
    return this.studentId;
  }

  public getStudentID(): string {
    return this.studentId;
  }

  public getQuizId(): string {
    return this.quizId;
  }

  public getQuizID(): string {
    return this.quizId;
  }

  public getDeadline(): Date {
    return this.deadline;
  }

  public getSubmitDate(): Date | null {
    return this.submitDate;
  }

  public isBeforeDeadline(today: Date): boolean {
    return today < this.deadline;
  }

  public getResponses(): StudentResponse[] {
    return [...this.responses];
  }

  // Rule: after submission no answer can be added.
  public addResponse(response: StudentResponse): boolean {
    if (this.submitDate !== null) return false;
    this.responses.push(response);
    return true;
  }

  // Rule: submission before the deadline is mandatory.
  public submit(today: Date): SubmitResult {
    if (today >= this.deadline) {
      return { ok: false, reason: "The quiz submission deadline has passed." };
    }
    this.submitDate = today;
    return { ok: true, submittedAt: today };
  }

  public calculateTotalScore(): number {
    return this.responses.reduce((sum, response) => sum + (response.getAwardedPoints() ?? 0), 0);
  }

  public isFullyGraded(): boolean {
    return this.responses.every((response) => response.isGraded());
  }

  public getGradingStatus(): GradingStatus {
    const count = this.responses.filter((response) => response.isGraded()).length;
    if (count === 0) return "PENDING";
    return count === this.responses.length ? "GRADED" : "PARTIALLY_GRADED";
  }
}
