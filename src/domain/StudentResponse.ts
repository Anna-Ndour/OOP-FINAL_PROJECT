import type { Identifiable } from "./Identifiable";

// Shape returned by Member 1's Question.grade(studentAnswer): GradeResult.
// Kept structural so this domain does not import another member's file.
export interface AutoGradeResult {
  readonly graded: boolean;
  readonly pointsEarned: number;
  readonly status?: "graded" | "awaiting_grade";
}

export abstract class StudentResponse implements Identifiable {
  private awardedPoints: number | null;
  private readonly id: string;
  private readonly questionId: string;
  private readonly responseText: string;

  protected constructor(id: string, questionId: string, responseText: string) {
    if (!id.trim() || !questionId.trim()) {
      throw new Error("Response ID and question ID are required.");
    }
    this.id = id;
    this.questionId = questionId;
    this.responseText = responseText;
    this.awardedPoints = null;
  }

  public getId(): string {
    return this.id;
  }

  public getQuestionId(): string {
    return this.questionId;
  }

  public getResponseText(): string {
    return this.responseText;
  }

  // Alias used by Member 2's StudentQuizService: it passes getResponse()
  // to Member 1's Question.grade(). Same value, no rule duplicated.
  public getResponse(): string {
    return this.responseText;
  }

  public getAwardedPoints(): number | null {
    return this.awardedPoints;
  }

  public getGradingStatus(): "PENDING" | "GRADED" {
    return this.awardedPoints === null ? "PENDING" : "GRADED";
  }

  // Alias used by Member 2's QuizAttempt.calculateTotalScore().
  public isGraded(): boolean {
    return this.getGradingStatus() === "GRADED";
  }

  // Bridge for Member 2's submitQuiz: it calls response.applyGrade(gradeResult).
  // A question already guarantees its points are within its own maximum, so
  // this path only enforces "a response is never graded twice".
  public applyGrade(result: AutoGradeResult): void {
    if (!result.graded) return;
    if (this.awardedPoints !== null) return;
    this.awardedPoints = result.pointsEarned;
  }

  // Rule: a response is graded once, and a mark is between 0 and the maximum.
  public recordGrade(points: number, maximumPoints: number): void {
    if (this.awardedPoints !== null) throw new Error("This response has already been graded.");
    if (!Number.isFinite(points) || points < 0 || points > maximumPoints) {
      throw new Error(`Points must be between 0 and ${maximumPoints}.`);
    }
    this.awardedPoints = points;
  }
}
