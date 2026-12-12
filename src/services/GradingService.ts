import type { Quiz } from "../domain/Quiz";
import type { quizAttempt } from "../domain/quizAttempt";
import type { Repository } from "../storage/Repository";

export class GradingService {
  private quizzes: Repository<Quiz>;
  private attempts: Repository<quizAttempt>;
  constructor(quizzes: Repository<Quiz>, attempts: Repository<quizAttempt>) {
    this.quizzes = quizzes;
    this.attempts = attempts;
  }
  gradeWrittenResponse(attemptId: string, questionId: string, teacherId: string, points: number): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt || !attempt.isSubmitted()) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz || quiz.getTeacherId() !== teacherId) return false;
    const question = quiz.getQuestions().find((q) => q.getId() === questionId);
    const response = attempt.getResponses().find((r) => r.getQuestionId() === questionId);
    if (!question || !response || question.isAutoGraded() || response.isGraded()) return false;
    if (!response.setAwardedPoints(points, question.getPoints())) return false;
    this.attempts.save(attemptId, attempt);
    return true;
  }
  getSubmittedAttempts(): quizAttempt[] {
    return this.attempts.findAll().filter((a) => a.isSubmitted());
  }
  // undefined tant que la tentative n'est pas soumise et entièrement notée.
  getFinalScore(attemptId: string): number | undefined {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt || !attempt.isSubmitted()) return undefined;
    if (attempt.getResponses().some((r) => !r.isGraded())) return undefined;
    return attempt.computeScore();
  }
}
