// End-to-end check of the grading module (domain + service only).
// Run with: npx tsx src/demo.ts
import { Quiz } from "./domain/Quiz";
import { QuizAttempt } from "./domain/QuizAttempt";
import { ObjectiveQuestion } from "./domain/ObjectiveQuestion";
import { WrittenQuestion } from "./domain/WrittenQuestion";
import { MCQResponse } from "./domain/MCQResponse";
import { WrittenResponse } from "./domain/WrittenResponse";
import { GradingService } from "./services/GradingService";
import { InMemoryRepository } from "./storage/InMemoryRepository";
import type { Repository } from "./storage/Repository";

function check(condition: boolean, label: string): void {
  if (!condition) throw new Error(`FAILED: ${label}`);
  console.log(`OK: ${label}`);
}

function fixture(): {
  grading: GradingService;
  quizzes: Repository<Quiz>;
  attempts: Repository<QuizAttempt>;
} {
  const quizzes = new InMemoryRepository<Quiz>();
  const attempts = new InMemoryRepository<QuizAttempt>();
  const quiz = new Quiz("quiz-001", "teacher-001", "Demo quiz", [
    new ObjectiveQuestion("q-1", "Which language runs in the browser?", 5, "JavaScript"),
    new WrittenQuestion("q-2", "Explain the purpose of an API.", 10)
  ]);
  const attempt = new QuizAttempt("attempt-001", quiz.getId(), "student-001", [
    new WrittenResponse("r-2", "q-2", "An API allows systems to communicate.")
  ]);
  quizzes.save(quiz);
  attempts.save(attempt);
  return { grading: new GradingService(quizzes, attempts), quizzes, attempts };
}

// 1. Automatic grading of objective answers (Member 2 calls this after submit).
{
  const { grading, attempts } = fixture();
  const result = grading.gradeObjectiveAnswers("attempt-001");
  check(result.gradingStatus === "PENDING", "written answer stays PENDING after auto-grade");
  check(result.totalScore === 0, "written answer contributes 0 while pending");

  const attempt = attempts.findById("attempt-001")!;
  const objective = new MCQResponse("r-1", "q-1", "JavaScript");
  check(objective.getResponse() === "JavaScript", "getResponse() alias matches Member 2 contract");
  objective.applyGrade({ graded: true, pointsEarned: 5, status: "graded" });
  check(objective.isGraded() && objective.getAwardedPoints() === 5, "applyGrade() bridge records an auto grade");
  objective.applyGrade({ graded: true, pointsEarned: 5, status: "graded" });
  check(objective.getAwardedPoints() === 5, "applyGrade() refuses a second grade");
}

// 2. The teacher's sequence diagram: refused rule paths.
{
  const { grading } = fixture();
  let refused = "";
  try { grading.gradeQuizAttempt("wrong-teacher", "attempt-001", { "q-2": 8 }); }
  catch (error) { refused = error instanceof Error ? error.message : String(error); }
  check(refused === "You are not authorized to grade this quiz.", "wrong teacher is refused with a message");

  refused = "";
  try { grading.gradeQuizAttempt("teacher-001", "missing", {}); }
  catch (error) { refused = error instanceof Error ? error.message : String(error); }
  check(refused === "Attempt not found.", "unknown attempt is refused with a message");

  refused = "";
  try { grading.gradeQuizAttempt("teacher-001", "attempt-001", { "q-2": 11 }); }
  catch (error) { refused = error instanceof Error ? error.message : String(error); }
  check(refused === "Manual grade must be between 0 and 10.", "mark above the maximum is refused");
}

// 3. The teacher's sequence diagram: success path, then the idempotency rule.
{
  const { grading } = fixture();
  const result = grading.gradeQuizAttempt("teacher-001", "attempt-001", { "q-2": 8 });
  check(result.gradingStatus === "GRADED", "status becomes GRADED after the teacher marks the answer");
  check(result.totalScore === 8, "final score is the marked points");

  const again = grading.gradeQuizAttempt("teacher-001", "attempt-001", { "q-2": 2 });
  check(again.totalScore === 8, "a response is never graded twice");
}

// 4. Sample data wired in app.ts is usable.
{
  const quiz = Quiz.createDemoQuiz();
  const attempt = QuizAttempt.createDemoAttempt(quiz.getId());
  check(quiz.getTotalPoints() === 15, "demo quiz has 15 points in total");
  check(attempt.calculateTotalScore() === 5, "demo attempt starts partially graded");
  console.log("Demo scenario complete.");
}
