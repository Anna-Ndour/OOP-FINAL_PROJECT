import type { Quiz } from "../domain/Quiz";
import { quizAttempt } from "../domain/quizAttempt";
import type { studentResponse } from "../domain/studentResponse";
import type { Repository } from "../storage/Repository";

export class StudentQuizService {
  private quizzes: Repository<Quiz>;
  private attempts: Repository<quizAttempt>;
  constructor(quizzes: Repository<Quiz>, attempts: Repository<quizAttempt>) {
    this.quizzes = quizzes;
    this.attempts = attempts;
  }
  getAvailableQuizzes(now: Date): Quiz[] {
    return this.quizzes.findAll().filter((q) => q.isAvailable(now));
  }
  getAttemptsByStudent(studentId: string): quizAttempt[] {
    return this.attempts.findAll().filter((a) => a.getStudentId() === studentId);
  }
  startAttempt(attemptId: string, quizId: string, studentId: string, now: Date): quizAttempt | undefined {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.isAvailable(now) || this.attempts.findById(attemptId)) return undefined;
    const already = this.attempts.findAll().some((a) => a.getQuizId() === quizId && a.getStudentId() === studentId);
    if (already) return undefined;
    const attempt = new quizAttempt(attemptId, quizId, studentId);
    this.attempts.save(attemptId, attempt);
    return attempt;
  }
  recordAnswer(attemptId: string, response: studentResponse): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz?.getQuestions().some((q) => q.getId() === response.getQuestionId())) return false;
    if (!attempt.recordResponse(response)) return false;
    this.attempts.save(attemptId, attempt);
    return true;
  }
  submitAttempt(attemptId: string, now: Date): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz || !attempt.submit(now, quiz.getDeadline())) return false;
    for (const question of quiz.getQuestions()) {
      const response = attempt.getResponses().find((r) => r.getQuestionId() === question.getId());
      if (!response) continue;
      const points = question.grade(response);
      if (points !== undefined) response.setAwardedPoints(points, question.getPoints());
    }
    this.attempts.save(attemptId, attempt);
    return true;
  }
}
