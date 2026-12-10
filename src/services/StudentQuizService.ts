import type { Repository } from "../storage/Repository";
import type { Quiz } from "../domain/Quiz";
import type { Question } from "../domain/Question";
import { QuizAttempt } from "../domain/QuizAttempt";
import type { StudentResponse } from "../domain/StudentResponse";
import { TextResponse } from "../domain/TextResponse";
import { WrittenResponse } from "../domain/WrittenResponse";

export type AccessResult = { ok: true; questions: Question[] } | { ok: false; reason: string };
export type SubmitResult = { ok: true; totalScore: number } | { ok: false; reason: string; totalScore: number };
export type RevealResult = { ok: true; grades: (number | null)[] } | { ok: false; reason: string };

export class StudentQuizService {
  private readonly quizzes: Repository<Quiz>;
  private readonly saveAttempt: (attempt: QuizAttempt) => void;
  private readonly saveZeroGrade: (studentId: string, quizId: string, grade: number) => void;
  private nextAttemptNumber: number;

  public constructor(
    quizzes: Repository<Quiz>,
    saveAttempt: (attempt: QuizAttempt) => void,
    saveZeroGrade: (studentId: string, quizId: string, grade: number) => void,
    initialAttemptNumber = 1
  ) {
    this.quizzes = quizzes;
    this.saveAttempt = saveAttempt;
    this.saveZeroGrade = saveZeroGrade;
    this.nextAttemptNumber = initialAttemptNumber;
  }

  public getAvailableQuizzes(): Quiz[] {
    return this.quizzes.findAll().filter((quiz) => quiz.isPublished());
  }

  public accessQuiz(quiz: Quiz): AccessResult {
    if (!quiz.isPublished()) return { ok: false, reason: "This quiz is not available." };
    return { ok: true, questions: quiz.getQuestions() };
  }

  public createAttempt(studentId: string, quiz: Quiz, startDate: Date): QuizAttempt {
    return new QuizAttempt(
      `ATTEMPT-${this.nextAttemptNumber++}`,
      studentId,
      quiz.getId(),
      quiz.getDeadline(startDate),
      []
    );
  }

  // One response kind per answer. The question says how it is graded; no instanceof.
  public createResponse(id: string, question: Question, answer: string): StudentResponse {
    return question.isManuallyGraded()
      ? new WrittenResponse(id, question.getId(), answer)
      : new TextResponse(id, question.getId(), answer);
  }

  public saveAnswer(attempt: QuizAttempt, response: StudentResponse): boolean {
    return attempt.addResponse(response);
  }

  public submitQuiz(
    attempt: QuizAttempt,
    answers: { question: Question; response: StudentResponse }[],
    today: Date
  ): SubmitResult {
    const submission = attempt.submit(today);
    if (!submission.ok) {
      this.saveZeroGrade(attempt.getStudentId(), attempt.getQuizId(), 0);
      return { ok: false, reason: submission.reason, totalScore: 0 };
    }
    for (const answer of answers) {
      const grade = answer.question.grade(answer.response.getResponse());
      answer.response.applyGrade(grade);
    }
    const totalScore = attempt.calculateTotalScore();
    this.saveAttempt(attempt);
    return { ok: true, totalScore: totalScore };
  }

  // R4: nothing is revealed before the deadline.
  public revealGradesAfterDeadline(attempt: QuizAttempt, today: Date): RevealResult {
    if (attempt.isBeforeDeadline(today)) {
      return { ok: false, reason: "Grades are available only after the deadline." };
    }
    return { ok: true, grades: attempt.getResponses().map((response) => response.getAwardedPoints()) };
  }

  // R5: a missing submission gets zero, after the deadline only.
  public giveZeroToMissingSubmissions(
    quiz: Quiz,
    assignedStudentIds: string[],
    attempts: QuizAttempt[],
    today: Date
  ): string[] {
    if (today < quiz.getDeadline(new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000))) {
      return [];
    }
    const zeroed: string[] = [];
    for (const studentId of assignedStudentIds) {
      const submitted = attempts.some(
        (attempt) => attempt.getStudentId() === studentId && attempt.getSubmitDate() !== null
      );
      if (!submitted) {
        this.saveZeroGrade(studentId, quiz.getId(), 0);
        zeroed.push(studentId);
      }
    }
    return zeroed;
  }
}
