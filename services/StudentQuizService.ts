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
  //R1: The submission of quizzes before the deadline is mandatory
  getAvailableQuizzes(now: Date): Quiz[] {
    return this.quizzes.findAll().filter((q) => q.isAvailable(now));
  }
  getAttemptsByStudent(studentId: string): quizAttempt[] {
    return this.attempts.findAll().filter((a) => a.getStudentId() === studentId);
  }
  startAttempt(attemptId: string, quizId: string, studentId: string, now: Date): quizAttempt | undefined {
    const quiz = this.quizzes.findById(quizId);
    //R1: The submission of quizzes before the deadline is mandatory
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
    //R1: The submission of quizzes before the deadline is mandatory
    if (!quiz || !attempt.submit(now, quiz.getDeadline())) return false;
    //R2: MCQ are automatically graded after submission
    for (const question of quiz.getQuestions()) {
      const response = attempt.getResponses().find((r) => r.getQuestionId() === question.getId());
      if (!response) continue;
      const points = question.grade(response);
      //R3: Written waits for the teacher's correction (grade returns undefined)
      if (points !== undefined) response.setAwardedPoints(points, question.getPoints());
    }
    this.attempts.save(attemptId, attempt);
    return true;
  }

  //R4: Correct answers are visible only after the deadline
  revealCorrectAnswers(quiz: Quiz, now: Date): string[] | undefined {
    return quiz.revealCorrectAnswers(now);
  }

  //R5: Students who did not submitted before the deadline get zero
  giveZeroToMissingSubmissions(
    quiz: Quiz,
    studentIDs: string[],
    attempts: quizAttempt[],
    now: Date
  ): string[] {
    const zeroedStudentIDs: string[] = [];
    if (now < quiz.getDeadline()) return zeroedStudentIDs;
    for (const studentID of studentIDs) {
      const submitted = attempts.some(
        (a) => a.getStudentId() === studentID && a.isSubmitted()
      );
      if (!submitted) {
        const zero = new quizAttempt(
          `zero-${quiz.getId()}-${studentID}`,
          quiz.getId(),
          studentID
        );
        zero.submit(quiz.getDeadline(), quiz.getDeadline()); //R1: submitted at deadline
        this.attempts.save(zero.getId(), zero);
        zeroedStudentIDs.push(studentID);
      }
    }
    return zeroedStudentIDs;
  }
}
