# Member 2 — Nafissatou Diouf (Examination)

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
- `services/StudentQuizService.ts` — `getAvailableQuizzes`, `startAttempt`, `recordAnswer`, `submitAttempt`
- `domain/quizAttempt.ts` — `recordResponse`, `submit`
- `domain/Question.ts` hierarchy — polymorphic `grade` called on submit
