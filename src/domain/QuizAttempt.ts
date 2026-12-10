import type { Identifiable } from "./Identifiable";
import type { StudentResponse } from "./StudentResponse";
import type { GradingStatus } from "./GradingStatus";
import { MCQResponse } from "./MCQResponse";
import { WrittenResponse } from "./WrittenResponse";

export class QuizAttempt implements Identifiable {
  private readonly id: string;
  private readonly quizId: string;
  private readonly studentId: string;
  private readonly responses: StudentResponse[];

  public constructor(
    id: string,
    quizId: string,
    studentId: string,
    responses: StudentResponse[]
  ) {
    if (!id.trim() || !quizId.trim() || !studentId.trim()) {
      throw new Error("Attempt, quiz, and student IDs are required.");
    }
    this.id = id;
    this.quizId = quizId;
    this.studentId = studentId;
    this.responses = responses;
  }

  public getId(): string {
    return this.id;
  }

  public getQuizId(): string {
    return this.quizId;
  }

  // Alias used by Member 2's StudentQuizService (getQuizID).
  public getQuizID(): string {
    return this.quizId;
  }

  public getStudentId(): string {
    return this.studentId;
  }

  // Alias used by Member 2's StudentQuizService (getStudentID).
  public getStudentID(): string {
    return this.studentId;
  }

  public getResponses(): StudentResponse[] {
    return [...this.responses];
  }

  public calculateTotalScore(): number {
    return this.responses.reduce((sum, r) => sum + (r.getAwardedPoints() ?? 0), 0);
  }

  public isFullyGraded(): boolean {
    return this.responses.every((r) => r.getGradingStatus() === "GRADED");
  }

  public getGradingStatus(): GradingStatus {
    const count = this.responses.filter((r) => r.getGradingStatus() === "GRADED").length;
    if (count === 0) return "PENDING";
    return count === this.responses.length ? "GRADED" : "PARTIALLY_GRADED";
  }

  public static createDemoAttempt(quizId: string): QuizAttempt {
    const objective = new MCQResponse("r-1", "q-1", "JavaScript");
    objective.recordGrade(5, 5); // represents automatic grading at submission time
    const written = new WrittenResponse("r-2", "q-2", "An API allows software systems to communicate.");
    return new QuizAttempt("attempt-001", quizId, "student-001", [objective, written]);
  }
}
