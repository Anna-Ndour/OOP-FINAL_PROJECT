import type { Identifiable } from "./Identifiable";
import type { AnswerGrade } from "./AnswerGrade";

export interface SerializedResponse {
  readonly kind: "text" | "written";
  readonly id: string;
  readonly questionId: string;
  readonly responseText: string;
  readonly awardedPoints: number | null;
}

export abstract class StudentResponse implements Identifiable {
  private readonly id: string;
  private readonly questionId: string;
  private readonly responseText: string;
  private awardedPoints: number | null;

  protected constructor(id: string, questionId: string, responseText: string) {
    if (!id.trim() || !questionId.trim()) throw new Error("Response ID and question ID are required.");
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

  public getResponse(): string {
    return this.responseText;
  }

  public getAwardedPoints(): number | null {
    return this.awardedPoints;
  }

  public getGradingStatus(): "PENDING" | "GRADED" {
    return this.awardedPoints === null ? "PENDING" : "GRADED";
  }

  public isGraded(): boolean {
    return this.getGradingStatus() === "GRADED";
  }

  // A question already guarantees its points are within its own maximum.
  public applyGrade(grade: AnswerGrade): void {
    if (!grade.graded) return;
    if (this.awardedPoints !== null) return;
    this.awardedPoints = grade.pointsEarned;
  }

  // Rule: a response is graded once, and a mark is between 0 and the maximum.
  public recordGrade(points: number, maximumPoints: number): void {
    if (this.awardedPoints !== null) throw new Error("This response has already been graded.");
    if (!Number.isFinite(points) || points < 0 || points > maximumPoints) {
      throw new Error(`Points must be between 0 and ${maximumPoints}.`);
    }
    this.awardedPoints = points;
  }

  protected getKind(): "text" | "written" {
    return "text";
  }

  public toRecord(): SerializedResponse {
    return {
      kind: this.getKind(),
      id: this.id,
      questionId: this.questionId,
      responseText: this.responseText,
      awardedPoints: this.awardedPoints
    };
  }
}
