import type { Repository } from "../storage/Repository";
import type { Quiz } from "../domain/Quiz";
import type { QuizAttempt } from "../domain/QuizAttempt";
import { GradeResult } from "../domain/GradeResult";

export type StudentResult = { ok: true; result: GradeResult } | { ok: false; reason: string };

export class GradingService {
  private readonly quizRepository: Repository<Quiz>;
  private readonly attemptRepository: Repository<QuizAttempt>;

  public constructor(
    quizRepository: Repository<Quiz>,
    attemptRepository: Repository<QuizAttempt>
  ) {
    this.quizRepository = quizRepository;
    this.attemptRepository = attemptRepository;
  }

  // Called after submission. Already-graded responses are skipped (idempotent).
  public gradeObjectiveAnswers(attemptId: string): GradeResult {
    const attempt = this.attemptRepository.findById(attemptId);
    if (!attempt) throw new Error("Attempt not found.");
    const quiz = this.quizRepository.findById(attempt.getQuizId());
    if (!quiz) throw new Error("Quiz not found.");
    for (const response of attempt.getResponses()) {
      if (response.isGraded()) continue;
      const question = quiz.getQuestion(response.getQuestionId());
      if (!question) throw new Error(`Question ${response.getQuestionId()} was not found.`);
      if (!question.isManuallyGraded()) response.applyGrade(question.grade(response.getResponse()));
    }
    this.attemptRepository.save(attempt);
    return this.toResult(attempt, "Objective answers graded. Written answers may still be pending.");
  }

  // Teacher use case: only pending written answers get a mark.
  public gradeQuizAttempt(
    teacherId: string,
    attemptId: string,
    essayGrades: Record<string, number>
  ): GradeResult {
    const attempt = this.attemptRepository.findById(attemptId);
    if (!attempt) throw new Error("Attempt not found.");
    const quiz = this.quizRepository.findById(attempt.getQuizId());
    if (!quiz) throw new Error("Quiz not found.");
    if (quiz.getTeacherId() !== teacherId) {
      throw new Error("You are not authorized to grade this quiz.");
    }
    for (const response of attempt.getResponses()) {
      if (!questionIsPending(quiz, response.getQuestionId(), response.isGraded())) continue;
      const mark = essayGrades[response.getQuestionId()];
      if (mark === undefined) continue;
      const question = quiz.getQuestion(response.getQuestionId());
      if (!question) throw new Error(`Question ${response.getQuestionId()} was not found.`);
      const grade = question.grade(response.getResponse(), mark);
      response.recordGrade(grade.pointsEarned, question.getPoints());
    }
    this.attemptRepository.save(attempt);
    return this.toResult(attempt, "Teacher grading saved.");
  }

  // R4: the student sees the result only after the deadline.
  public getResultForStudent(studentId: string, attemptId: string, today: Date): StudentResult {
    const attempt = this.attemptRepository.findById(attemptId);
    if (!attempt) return { ok: false, reason: "Attempt not found." };
    if (attempt.getStudentId() !== studentId) return { ok: false, reason: "This attempt is not yours." };
    if (attempt.isBeforeDeadline(today)) {
      return { ok: false, reason: "Grades are available only after the deadline." };
    }
    return { ok: true, result: this.toResult(attempt, "Result published.") };
  }

  private toResult(attempt: QuizAttempt, message: string): GradeResult {
    return new GradeResult(
      attempt.getId(),
      attempt.calculateTotalScore(),
      attempt.getGradingStatus(),
      message
    );
  }
}

function questionIsPending(quiz: Quiz, questionId: string, alreadyGraded: boolean): boolean {
  const question = quiz.getQuestion(questionId);
  return question !== undefined && question.isManuallyGraded() && !alreadyGraded;
}
