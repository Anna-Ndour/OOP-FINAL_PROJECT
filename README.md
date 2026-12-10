# Quiz & Exam Engine

A browser-based TypeScript application where a teacher builds and manages quizzes and grades attempts, and a student takes an exam then sees the result after the deadline. The app enforces its rules in the domain: a quiz needs at least one valid question, a late submission gets zero, an answer is never graded twice, and results are hidden until the deadline.

## Members

| Member | Area |
|---|---|
| Member 1 | Quiz management — create, edit, add/remove questions, validate and publish quizzes |
| Member 2 | Examination — log in, take a quiz, submit answers |
| Member 3 | Grading & results — auto-grade, teacher correction, publish result |

## Install and run

```bash
npm install
npm run dev
```

Open the URL printed by Vite. `npm run build` must finish with 0 errors before submission. Run `npm run demo` for a no-UI check of the whole scenario.

## Features

- **Teacher / Create quiz** — title, time limit, passing score, and MCQ / True-False / Short Answer / Written questions with validation.
- **Teacher / Manage quizzes** — edit quiz details, add questions, remove questions (refuses removing the last question), and publish.
- **Student / Take quiz** — log in, see published quizzes, pick MCQ/True-False choices or type written answers, submit before the deadline.
- **Teacher / Grade attempts** — auto-grade objective answers, then enter marks for written answers; ownership and mark limits are refused with messages.
- **Student / View result** — score and status only after the deadline.

Sample data is created at startup: one published quiz with four kinds of questions, one student (`student@example.com` / `pass`), one teacher (`teacher@example.com` / `pass`), one partially graded attempt (`ATTEMPT-1`) and one fully graded past attempt (`ATTEMPT-2`, score 23/25).

## Structure

```text
src/domain/     classes and rules (no UI or storage imports)
src/services/   QuizService, AuthService, StudentQuizService, GradingService
src/storage/    Repository<T> interface, InMemoryRepository<T>, LocalStorageRepository<T>
src/ui/         AppShell, five screens (CreateQuizScreen, ManageQuizScreen, StudentScreen, GradingScreen, ResultScreen)
src/app.ts      creates repositories, sample data, services, and wiring
src/main.ts     entry point loaded by index.html
docs/           use cases, class diagram, sequence diagrams, architecture, OOP principles
```

Quizzes and attempts persist across page refreshes via `LocalStorageRepository<T>` (`localStorage`). The layers keep the domain independent of the UI.

## Diagrams

The three use-case diagrams are in `docs/assets/`: `uc-quiz-management.png` (Member 1), `quiz-assessment.png` (Member 2), and `uc-grading-results.png` (Member 3).
