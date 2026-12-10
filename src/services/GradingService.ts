import type { Quiz } from "../domain/Quiz";
import type { QuizAttempt } from "../domain/QuizAttempt";
import { GradeResult } from "../domain/GradeResult";
import type { Repository } from "../storage/Repository";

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

  // Member 2 calls this after submission: objective answers are auto-graded;
  // written answers stay pending. A second call grades nothing (idempotent).
  public gradeObjectiveAnswers(attemptId: string): GradeResult {
    const attempt = this.attemptRepository.findById(attemptId);
    if (!attempt) throw new Error("Attempt not found.");
    const quiz = this.quizRepository.findById(attempt.getQuizId());
    if (!quiz) throw new Error("Quiz not found.");
    for (const response of attempt.getResponses()) {
      if (response.getGradingStatus() === "GRADED") continue;
      const question = quiz.getQuestion(response.getQuestionId());
      if (!question) throw new Error(`Question ${response.getQuestionId()} was not found.`);
      if (!question.isManuallyGraded()) {
        const points = question.grade(response);
        if (points === null) throw new Error("Objective question returned no grade.");
        response.recordGrade(points, question.getPoints());
      }
    }
    this.attemptRepository.save(attempt);
    return this.toResult(attempt, "Objective answers graded. Written answers may still be pending.");
  }

  // Member 3's teacher use case: grade only pending written answers.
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
      const question = quiz.getQuestion(response.getQuestionId());
      if (!question) throw new Error(`Question ${response.getQuestionId()} was not found.`);
      if (!question.isManuallyGraded() || response.getGradingStatus() === "GRADED") continue;
      const mark = essayGrades[response.getQuestionId()];
      if (mark === undefined) continue;
      const points = question.grade(response, mark);
      if (points !== null) response.recordGrade(points, question.getPoints());
    }
    this.attemptRepository.save(attempt);
    return this.toResult(attempt, "Teacher grading saved.");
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
