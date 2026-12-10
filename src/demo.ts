import { app } from "./app";

function check(condition: boolean, label: string): void {
  if (!condition) throw new Error(`FAILED: ${label}`);
  console.log(`OK: ${label}`);
}

const login = app.auth.authenticate("student@example.com", "pass");
check(login.ok && login.user.getRole() === "student", "student can log in");
const denied = app.auth.authenticate("teacher@example.com", "pass");
check(!denied.ok, "teacher cannot take the student exam");

const quizzes = app.quizService.getAllQuizzes();
check(quizzes.length === 1 && quizzes[0].isPublished(), "one published sample quiz");
const quiz = quizzes[0];
check(quiz.getQuestions().length === 4, "four sample questions of different kinds");

const attempts = app.attempts.findAll();
check(attempts.length === 2, "two sample attempts");
const current = attempts.find((attempt) => attempt.getId() === "ATTEMPT-1")!;
check(current.getGradingStatus() === "PARTIALLY_GRADED", "current attempt waits for teacher grading");
const past = attempts.find((attempt) => attempt.getId() === "ATTEMPT-2")!;
check(past.getGradingStatus() === "GRADED", "past attempt is fully graded");

const before = app.studentQuiz.revealGradesAfterDeadline(current, new Date());
check(!before.ok, "grades are refused before the deadline");
const result = app.grading.getResultForStudent("student-001", past.getId(), new Date());
check(result.ok && result.result.totalScore === 23, "result released after deadline with total 23");

let refusal = "";
try {
  app.grading.gradeQuizAttempt("wrong-teacher", current.getId(), { Q4: 5 });
} catch (error) {
  refusal = error instanceof Error ? error.message : String(error);
}
check(refusal === "You are not authorized to grade this quiz.", "wrong teacher refused");

const graded = app.grading.gradeQuizAttempt("teacher-001", current.getId(), { Q4: 8 });
check(graded.totalScore === 23 && graded.gradingStatus === "GRADED", "teacher grading completes the attempt");

console.log("Full application scenario complete.");
