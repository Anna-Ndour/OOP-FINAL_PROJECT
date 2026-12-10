# Integration notes — Member 3 (Grading & Results)

Member 2 calls `gradingService.gradeObjectiveAnswers(attemptId)` after the submission is saved. Objective answers are graded automatically; written answers stay pending.

The teacher grading screen calls `gradingService.gradeQuizAttempt(teacherId, attemptId, { "written-question-id": 8 })`.

This module was aligned with the code actually pushed by Members 1 and 2 on GitHub, not only with the diagrams. **No file from another member is changed in this branch.** The table below is the shared contract the integration owner should use in the single `app.ts`.

## Contract mapping

| Concept | Member 1 (`quiz-management`) | Member 2 (`quiz-assessment`) | Member 3 (this branch) | Bridge to use at integration |
|---|---|---|---|---|
| Question | `abstract Question.grade(answer: string): GradeResult`, `validate()`, `getPoints()` | uses Member 1 questions | `abstract Question.grade(response, manualPoints?): number \| null`, `isManuallyGraded()`, `getPoints()` | Wrap a Member 1 question in a small adapter (below) so `GradingService` can call its own contract. |
| Response | — | `StudentResponse.getResponse()`, `applyGrade(GradeResult)`, `isGraded()`, numeric `responseID` | `StudentResponse.getResponseText()` **and** `getResponse()`, `applyGrade(AutoGradeResult)`, `isGraded()`, string `getId()` | Already compatible: the aliases were added to Member 3's class. String ↔ numeric IDs are mapped by the adapter in `app.ts`. |
| Quiz | `Quiz.getQuestions()`, `getTotalPoints()`, `isPublished()`, but **no** `getQuestion(id)` | `Quiz` from Member 1 | `Quiz.getQuestion(id)` is required by `GradingService` | Use `quiz.getQuestions().find(q => q.getId() === id)`, or add `getQuestion` to the adapter, without changing Member 1's file. |
| Attempt | — | `QuizAttempt.getQuizID()`, `getStudentID()`, `getResponses()`, deadline and `submitDate` | `QuizAttempt.getQuizId()` **and** `getQuizID()`, `getStudentId()` **and** `getStudentID()`, `getResponses()` | Prefer Member 2's attempt as the stored entity; expose `getQuizId()` and `getId()` through a thin adapter for `GradingService`. |
| Repository | `Repository<T extends { getId(): string }>`: `save`, `findById`, `findAll` | `MySQLRepository<T>` implements it | same interface plus optional `delete` | Structurally compatible: a class with extra methods still satisfies the interface. |

## Adapter used by the integration owner

```ts
// In the shared app.ts only — not in this member's branch.
class GradingQuestionAdapter {
  constructor(private readonly question: Member1Question) {}

  getId(): string { return this.question.getId(); }
  getPoints(): number { return this.question.getPoints(); }

  // No instanceof: ask the question itself how it behaves.
  isManuallyGraded(): boolean {
    return this.question.grade("").status === "awaiting_grade";
  }

  grade(_response: StudentResponse, manualPoints?: number): number | null {
    if (this.isManuallyGraded()) {
      return manualPoints === undefined ? null : manualPoints;
    }
    const result = this.question.grade(_response.getResponse());
    return result.graded ? result.pointsEarned : null;
  }
}
```

Member 1's `ShortAnswerQuestion` grades itself automatically, so it flows through the same adapter with no change. Member 1's `WrittenQuestion` returns `awaiting_grade`, so it waits for the teacher, as required by Member 3 and Member 2's rule R3.

## Rules owned by this module

| # | Rule | Where enforced |
|---|---|---|
| G1 | A response is never graded twice | `src/domain/StudentResponse.ts` (`recordGrade`, `applyGrade`) |
| G2 | A mark is between 0 and the question's maximum | `src/domain/StudentResponse.ts` (`recordGrade`) and `src/domain/WrittenQuestion.ts` (`grade`) |
| G3 | Only the quiz's teacher may grade the attempt | `src/services/GradingService.ts` (`gradeQuizAttempt`) — rule involving two objects |
| G4 | An objective answer with no predefined answer is refused | `src/domain/ObjectiveQuestion.ts` (constructor) |
| G5 | Attempt, quiz and question must exist before grading | `src/services/GradingService.ts` (both service methods) |

Refusals are clear messages caught and displayed by `src/ui/GradingScreen.ts`; the app never shows a blank screen.
