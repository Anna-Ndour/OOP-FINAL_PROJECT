# Member 3 — Assietou Sy (Grading & results)

## Area

List submitted attempts, grade written answers (ownership and range checks), compute final score, let the student view results.

## Use-case diagram

![Grading and results](assets/uc-grading-results.png)

(Image kept as-is from the repository.)

## Use-case description — Grade quiz attempt

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | A submitted attempt exists |
| **Main success scenario** | 1. Teacher opens the attempt. 2. System verifies ownership. 3. Teacher enters marks for written answers. 4. System saves and computes final score when complete. |
| **Extensions** | **2a.** Wrong teacher → refusal. **3a.** Mark outside 0…max or already graded → refusal. |
| **Postconditions** | Written answers are graded; final score available when every response is graded. |

## Sequence diagram

Owner: **Assietou Sy**

(See `docs/sequence-diagrams.md` section 3 — Grade a quiz attempt.)

## Matching code

- `src/services/GradingService.ts` — `getSubmittedAttempts`, `gradeWrittenResponse`, `getFinalScore`
- `src/domain/studentResponse.ts` — `setAwardedPoints` (range + already-graded protection)
- `src/domain/quizAttempt.ts` — `computeScore`
