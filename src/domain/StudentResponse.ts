export abstract class studentResponse {
  protected questionId: string;
  protected awardedPoints: number | undefined;
  constructor(questionId: string) {
    this.questionId = questionId;
    this.awardedPoints = undefined;
  }
  getQuestionId(): string { return this.questionId; }
  getAwardedPoints(): number | undefined { return this.awardedPoints; }
  isGraded(): boolean { return this.awardedPoints !== undefined; }
  setAwardedPoints(points: number, maxPoints: number): boolean {
    if (!Number.isFinite(points) || points < 0 || points > maxPoints) return false;
    this.awardedPoints = points;
    return true;
  }
}
