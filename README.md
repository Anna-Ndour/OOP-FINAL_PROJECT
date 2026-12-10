# Quiz & Exam Engine

A browser-based TypeScript application where a teacher builds quizzes and grades attempts, and a student takes an exam then sees the result after the deadline. The app enforces its rules in the domain: a quiz needs at least one valid question, a late submission gets zero, an answer is never graded twice, and results are hidden until the deadline.

## Members

| Member | Area |
|---|---|
| Member 1 | Quiz management — create and validate questions and quizzes |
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
- **Student / Take quiz** — log in, see published quizzes, answer, submit before the deadline.
- **Teacher / Grade attempts** — auto-grade objective answers, then enter marks for written answers; ownership and mark limits are refused with messages.
- **Student / View result** — score and status only after the deadline.

Sample data is created at startup: one published quiz with four kinds of questions, one student, one teacher, one partially graded attempt and one fully graded past attempt (score 23/25).

## Structure

```
src/domain/     classes and rules (no UI or storage imports)
src/services/   QuizService, AuthService, StudentQuizService, GradingService
src/storage/    Repository<T> interface and InMemoryRepository<T>
src/ui/         AppShell, four screens
src/app.ts      creates repositories, sample data, services, and wiring
src/main.ts     entry point loaded by index.html
docs/           use cases, class diagram, sequence diagrams, architecture, OOP principles
```

Storage is in memory, so data resets on refresh. The layers keep the domain independent of the UI.

## Screenshots

The use-case diagrams are in `docs/assets/`: `uc-quiz-management.png` (Member 1), `quiz-assessment.png` (Member 2). Member 3's use-case source is in `docs/use-cases.md`.
