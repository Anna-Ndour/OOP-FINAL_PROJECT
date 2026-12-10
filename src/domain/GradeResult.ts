import type { GradingStatus } from "./GradingStatus";

export class GradeResult {
  public readonly attemptId: string;
  public readonly totalScore: number;
  public readonly gradingStatus: GradingStatus;
  public readonly message: string;

  public constructor(
    attemptId: string,
    totalScore: number,
    gradingStatus: GradingStatus,
    message: string
  ) {
    this.attemptId = attemptId;
    this.totalScore = totalScore;
    this.gradingStatus = gradingStatus;
    this.message = message;
  }
}
