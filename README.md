# Quiz & Exam Engine — Member 3: Grading & Results

A browser-based TypeScript application where a teacher grades quiz attempts and students receive their results. This branch contains **only the Grading & Results module (Member 3)**; the questions (Member 1) and exam-taking (Member 2) modules stay on their own branches and are not modified here.

The module auto-grades objective answers, lets the teacher grade written answers, calculates the final score, and enforces its rules inside the domain objects: a response is never graded twice, a mark is between 0 and the question's maximum, and only the teacher who owns the quiz may grade it.

## Members

| Member | Area | Branch |
|---|---|---|
| Member 1 | Question management | `quiz-management` |
| Member 2 | Quiz & exam management | `quiz-assessment` |
| Member 3 (Anna Ndour) | Grading & results | `grading-and-result` |

## Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to check the whole project with `tsc` before building — it must finish with 0 errors.

## What works in this module

- `gradeObjectiveAnswers(attemptId)` — auto-grades objective answers and leaves written answers pending (called by Member 2 after submission).
- `gradeQuizAttempt(teacherId, attemptId, essayGrades)` — grades pending written answers, checks teacher ownership, saves the attempt and returns a `GradeResult` (score + status).
- A teacher grading screen with sample data and clear refusal messages.
- `src/demo.ts` — a no-UI end-to-end check of the rules and the sequence-diagram scenario.

Run the check with:

```bash
npx --yes tsx src/demo.ts
```

## Structure

- `src/domain/` — grading entities and rules (no UI or storage imports)
- `src/services/` — `GradingService`, one method per use case
- `src/storage/` — generic `Repository<T>` interface and in-memory implementation
- `src/ui/` — teacher grading screen
- `src/app.ts` — creates repositories, sample data and the service
- `docs/` — use-case, class, sequence, architecture and OOP documentation for this member

## Data and integration

Storage is in memory, so data resets on refresh. `docs/INTEGRATION_NOTES.md` gives the exact contract mapping to Members 1 and 2, including the small adapter the integration owner needs in `app.ts`.
