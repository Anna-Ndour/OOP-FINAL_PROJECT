import type { studentResponse } from "./studentResponse";

export class quizAttempt {
  private id: string;
  private quizId: string;
  private studentId: string;
  private submitted: boolean;
  private submittedAt: Date | undefined;
  private responses: studentResponse[];
  constructor(id: string, quizId: string, studentId: string) {
    this.id = id;
    this.quizId = quizId;
    this.studentId = studentId;
    this.submitted = false;
    this.submittedAt = undefined;
    this.responses = [];
  }
  getId(): string { return this.id; }
  getQuizId(): string { return this.quizId; }
  getStudentId(): string { return this.studentId; }
  isSubmitted(): boolean { return this.submitted; }
  getSubmittedAt(): Date | undefined { return this.submittedAt; }
  getResponses(): studentResponse[] { return [...this.responses]; }
  recordResponse(response: studentResponse): boolean {
    //R1: The submission of quizzes before the deadline is mandatory
    if (this.submitted) return false;
    this.responses = this.responses.filter((r) => r.getQuestionId() !== response.getQuestionId());
    this.responses.push(response);
    return true;
  }
  //R1: The submission of quizzes before the deadline is mandatory
  submit(now: Date, deadline: Date): boolean {
    if (this.submitted || now >= deadline) return false;
    this.submitted = true;
    this.submittedAt = now;
    return true;
  }
  computeScore(): number {
    return this.responses.reduce((sum, r) => sum + (r.getAwardedPoints() ?? 0), 0);
  }
}
