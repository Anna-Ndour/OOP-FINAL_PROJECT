# Member 2 — Nafissatou Diouf (Examination)

## Rules

| # | Rule |
|---|---|
| R1 | The submission of quizzes before the deadline is mandatory |
| R2 | MCQ are automatically graded after submission |
| R3 | Written waits for the teacher's correction |
| R4 | Correct answers are visible only after the deadline |
| R5 | Students who did not submitted before the deadline get zero |

## Rules in the code

| # | Where | Why here |
|---|---|---|
| R1 | `domain/quizAttempt.ts` — `submit(now, deadline)`; `domain/Quiz.ts` — `isAvailable(now)` | The objects that own the deadline refuse a late submission. |
| R2 | `services/StudentQuizService.ts` — `submitAttempt`; `domain/MCQQuestion.ts` — `grade` | Each question grades itself after submission; no `instanceof`. |
| R3 | `domain/writtenQuestion.ts` — `grade` returns `undefined` | No automatic mark is assigned, so the written answer stays pending. |
| R4 | `domain/Quiz.ts` — `revealCorrectAnswers(now)` | The quiz checks the deadline before returning correct answers. |
| R5 | `services/StudentQuizService.ts` — `giveZeroToMissingSubmissions(...)` | The service sees all students and all attempts, so it can find the missing ones. |

## Area

Log in, list available quizzes, start an attempt, record answers, submit.

## Use-case diagram

![Examination](assets/quiz-assessment.png)

(Image kept as-is from the repository.)

## Use-case description — Take a quiz

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | Student account exists; at least one published quiz is still before its deadline |
| **Main success scenario** | 1. Student logs in. 2. System lists available quizzes. 3. Student starts an attempt. 4. Student records answers. |
| **Extensions** | **1a.** Unknown email → “Account not found”. **3a.** Quiz unavailable or already attempted → attempt refused. |
| **Postconditions** | An open attempt exists with the student’s answers. |

## Sequence diagram

Owner: **Nafissatou Diouf**

(See `docs/sequence-diagrams.md` section 2 — Take a quiz.)

## Matching code

- `services/authService.ts` — `authenticate`
- `services/StudentQuizService.ts` — `getAvailableQuizzes`, `startAttempt`, `recordAnswer`, `submitAttempt`, `giveZeroToMissingSubmissions`, `revealCorrectAnswers`
- `domain/quizAttempt.ts` — `recordResponse`, `submit`
- `domain/Quiz.ts` — `isAvailable`, `revealCorrectAnswers`
- `domain/Question.ts` hierarchy — polymorphic `grade` and `getCorrectAnswer`
