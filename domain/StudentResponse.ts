export abstract class studentResponse {
  protected questionId: string;
  protected awardedPoints: number | undefined;
  constructor(questionId: string) {
    this.questionId = questionId;
    this.awardedPoints = undefined;
  }
  getQuestionId(): string { return this.questionId; }
  getAwardedPoints(): number | undefined { return this.awardedPoints; }
  //R3: Written waits for the teacher's correction (still ungraded)
  isGraded(): boolean { return this.awardedPoints !== undefined; }
  //R2: MCQ are automatically graded after submission
  setAwardedPoints(points: number, maxPoints: number): boolean {
    if (!Number.isFinite(points) || points < 0 || points > maxPoints) return false;
    this.awardedPoints = points;
    return true;
  }
}
