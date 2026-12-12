# Quizly — Quiz & Exam Engine

A complete full-stack TypeScript web application for teachers and students. Teachers create, edit, publish and grade quizzes; students register, sign in, take assessments and see their results once released. All data is stored in **MySQL** through a real Express API — nothing is kept in browser storage.

---

## 1. Quick start

### Prerequisites

- **Node.js 20+** (18+ also works; developed on Node 24) and npm
- **MySQL 8+** running on `127.0.0.1:3306` (or a reachable MySQL server)

> **Windows PowerShell note:** if `npm.ps1` is blocked by the execution policy, run the same commands with `cmd /c "npm …"` or use a terminal where scripts are allowed. No application code depends on this.

### Install and run

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run db:setup            # creates the database and all tables from schema.sql
npm run db:seed             # demo teacher/student + sample quizzes (optional)
npm run dev                 # API on http://127.0.0.1:4000, web on http://127.0.0.1:5173
```

Open **http://127.0.0.1:5173** in a browser.

Production build (the API then serves the built frontend itself on port 4000):

```bash
npm run build
npm start
# open http://127.0.0.1:4000
```

### Demo accounts (created by `npm run db:seed`)

| Role | Email | Password |
|---|---|---|
| Teacher | `teacher@quizly.demo` | `Teacher@123` |
| Student | `student@quizly.demo` | `Student@123` |

These are **stored accounts with hashed passwords** — nobody is signed in automatically. Normal registration works for both roles and is the recommended path for new users.

### Environment variables (`.env`)

| Variable | Example | Purpose |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `quizly` | MySQL user |
| `DB_PASSWORD` | `quizly_pass` | MySQL password |
| `DB_NAME` | `quizly` | Database name |
| `PORT` | `4000` | Express port |
| `SESSION_SECRET` | long random string | Signs the session cookie |

The example user can be created with:

```sql
CREATE DATABASE IF NOT EXISTS quizly CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'quizly'@'127.0.0.1' IDENTIFIED BY 'quizly_pass';
GRANT ALL PRIVILEGES ON quizly.* TO 'quizly'@'127.0.0.1';
FLUSH PRIVILEGES;
```

`.env` is ignored by Git. Database credentials are never sent to the browser.

**On this machine:** MySQL 8.4.9 was installed with winget but no Windows service was created. Its data directory is `C:\Users\assie\mysql-data` and the `quizly` user was already created. If MySQL is not running after a reboot, start it in a terminal:

```powershell
& 'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe' --datadir='C:\Users\assie\mysql-data' --port=3306 --bind-address=127.0.0.1
```

Keep that terminal open while using the app. On another computer, install MySQL normally and follow the `.env` instructions above.

---

## 2. What works

### Authentication and access control

- Registration for **Teacher** and **Student** with role-specific fields, client and server validation, duplicate-email rejection, bcrypt password hashing.
- Login with clear invalid-credentials messages, logout, persistent session cookie (`httpOnly`, `sameSite`), `/api/auth/me` session restore.
- Protected pages and protected API routes: unauthenticated users get `401`, wrong role gets `403`.

### Teacher workspace

- Overview with real counts (quizzes, drafts, published, submissions, pending grading), recent activity and per-quiz averages.
- Quiz editor: title, description, instructions, passing score, optional time limit, deadline; add/remove MCQ and written questions; define options, the correct answer, points and a rubric; save drafts; publish.
- Published quizzes are locked against edits and question changes (domain rule).
- Submission review, manual grading of written answers with a 0…maximum range check, result release.
- Individual results and quiz performance with question-level averages.

### Student workspace

- Available published quizzes with instructions, points, deadline and optional time limit.
- Focused assessment interface: numbered questions, MCQ radio buttons, written text areas, question navigation, progress indicator, live timer, review-and-submit confirmation, unanswered-question warning.
- Answers are saved while working; submitted attempts are permanently locked.
- Attempt history and released results with a full answer review.

### Grading

- MCQ answers are graded automatically on submit using the teacher's correct option.
- Written answers stay pending until the teacher assigns points.
- The final score is only available when **every** response is graded, and is hidden from the student until the teacher releases it.
- Correct answers are never exposed to students before release.

---

## 3. Rules enforced by the code

The rules come **only** from the original project documents. There are three distinct original sets; they are not merged and no new rule was invented.

### Member 1 — Anna Ndour (quiz management)

Source: `Member1/docs/Member_1-OOPwork.md` (Git history) / `Member_1-OOPwork.md`

| # | Rule |
|---|---|
| R1 | A quiz must have a non-empty title and at least 1 question |
| R2 | Every question must have a non-empty prompt and `points > 0`, and the passing score must be between `0` and total points |
| R3 | MCQ, True/False, and Short Answer questions require a predefined correct answer (auto-graded); Written questions have no predefined answer and await manual teacher grading |
| R4 | An MCQ must have at least 2 choices and exactly 1 valid correct answer |
| R5 | A teacher can choose an optional time limit; when `timeLimit` reaches `0`, the quiz closes (unanswered questions receive `0` points) |

### Member 2 — Nafissatou Dioud (examination)

Source: `docs/member2-oop-project.md` (Git history) / `Member_2-OOPwork.md`

| # | Rule |
|---|---|
| R1 | The submission of quizzes before the deadline is mandatory |
| R2 | MCQ are automatically graded after submission |
| R3 | Written waits for the teacher's correction |
| R4 | Correct answers are visible only after the deadline |
| R5 | Students who did not submitted before the deadline get zero |

### Member 3 — Assietou Sy (grading and results)

Source: `docs/INTEGRATION_NOTES.md`, “Rules owned by this module”

| # | Rule | Where enforced |
|---|---|---|
| G1 | A response is never graded twice | `src/domain/studentResponse.ts` (`isGraded` check in `GradingService`) |
| G2 | A mark is between 0 and the question's maximum | `src/domain/studentResponse.ts` (`setAwardedPoints`) |
| G3 | Only the quiz's teacher may grade the attempt | `src/services/GradingService.ts` (`gradeWrittenResponse`) |
| G4 | An objective answer with no predefined answer is refused | `src/domain/MCQQuestion.ts` (`validate`) |
| G5 | Attempt, quiz and question must exist before grading | `src/services/GradingService.ts` |

Rules are enforced in the domain classes and services, not in the UI. The frontend only sends actions and displays the result or a clear refusal message. The API re-checks everything server-side, so a crafted request cannot bypass a rule.

> The R1–R5 table in `Final_Project_Example.md` belongs to the professor's **library lending example**, not to this project; it is not applied here.

---

## 4. Architecture

```text
client/            React + Vite UI (pages, components, API client)
server/            Express API (routes, session, DTOs, validation, store)
src/domain/        the 19 original OOP classes — plain TypeScript, all rules
src/services/      authService, QuizService, StudentQuizService, GradingService
src/storage/       Repository<T> and MySQLRepository<T> (mysql2 pool)
schema.sql         MySQL schema with foreign keys and unique constraints
scripts/           db-setup, seed, end-to-end API test
```

Flow of one action: `UI → HTTP API → service → domain rule → Repository → MySQL → response → UI`.

### OOP preservation

The 19 original classes keep their exact names, capitalization, attributes, constructors, methods and relationships: `User`, `Teacher`, `Student`, `authService`, `Repository<T>`, `MySQLRepository<T>`, `Gradable<T>`, `Question`, `answerOption`, `MCQQuestion`, `writtenQuestion`, `studentResponse`, `MCQResponse`, `writtenResponse`, `Quiz`, `quizAttempt`, `QuizService`, `StudentQuizService`, `GradingService`.

Authorized, documented changes:

1. **`MySQLRepository<T>`** — the original class used an in-memory `Map`. It keeps the class name, `Repository<T>`, and the public methods `save/findById/findAll` (with no configuration it still behaves exactly like the original `Map`). It gains optional `load()`/`flush()` and configuration hooks so the same objects are persisted in MySQL. Justification: the requirement is real persistence across restarts.
2. **Union with `code_sequence.md`** — that file already contained `Quiz.update()`, `QuizService.editQuiz()`, `StudentQuizService.getAttemptsByStudent()` and `save()` calls after mutations; they were integrated, with nothing removed or renamed. Justification: editing quizzes, viewing attempts and persistence need them.
3. **Optional appended parameters** `description`/`instructions` on `Quiz` and `QuizService.createQuiz/editQuiz`, and an optional `teacherId` on mutating service methods for ownership checks. Existing calls remain valid. Justification: the product brief requires descriptions/instructions and ownership enforcement.
4. **`timeLimitMinutes` and `timeLimitMinutes` in DTOs** — added to expose the existing domain field to the UI.

Original academic documents and diagrams were **not edited**.

---

## 5. API endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | public | health check |
| POST | `/api/auth/register` | public | register Teacher or Student |
| POST | `/api/auth/login` | public | sign in |
| POST | `/api/auth/logout` | signed in | sign out |
| GET | `/api/auth/me` | signed in | current session |
| GET | `/api/teacher/overview` | Teacher | dashboard statistics |
| GET/POST | `/api/teacher/quizzes` | Teacher | list / create draft |
| GET/PATCH | `/api/teacher/quizzes/:id` | Teacher | read / edit |
| POST | `/api/teacher/quizzes/:id/questions` | Teacher | add question |
| DELETE | `/api/teacher/quizzes/:id/questions/:questionId` | Teacher | remove question |
| POST | `/api/teacher/quizzes/:id/publish` | Teacher | publish |
| GET | `/api/teacher/attempts` | Teacher | all submissions |
| GET | `/api/teacher/attempts/:id` | Teacher | one submission |
| POST | `/api/teacher/attempts/:id/grade` | Teacher | grade a written answer |
| POST | `/api/teacher/attempts/:id/release` | Teacher | release results |
| GET | `/api/teacher/results/:quizId` | Teacher | quiz performance |
| GET | `/api/student/quizzes` | Student | available quizzes |
| GET/POST | `/api/student/attempts` | Student | my attempts / start |
| GET | `/api/student/attempts/:id` | Student | attempt and questions |
| PATCH | `/api/student/attempts/:id/answers` | Student | save an answer |
| POST | `/api/student/attempts/:id/submit` | Student | submit |
| GET | `/api/student/results/:attemptId` | Student | result once released |

---

## 6. Tests

```bash
npm run typecheck     # TypeScript, strict, both client and server
npm run build         # typecheck + production bundle, 0 errors
npm run test:e2e      # full API scenario against the running server
```

The end-to-end script verifies: teacher/student registration and login, correct dashboards by role, role access denial, quiz creation/question addition/publication, student access and submission, automatic MCQ grading, manual written grading, result release, score calculation, refusal of forbidden actions, duplicate email, invalid credentials, and rows physically stored in MySQL.

It was run successfully against the live API. The browser flow (login → dashboard → assessment → grading → released result) was also verified visually.

**Persistence** was verified after stopping and restarting the API process: accounts, quizzes, questions, attempts, responses and marks all remained in MySQL.

---

## 7. Git / GitHub

No commit, push or merge was performed. The repository found locally is
`https://github.com/Anna-Ndour/OOP-FINAL_PROJECT.git` (branches `main`, `quiz-management`, `quiz-assessment`, `grading-and-result`). Integration is prepared in this separate working copy so the existing member branches and original files remain untouched. Ask before any push or merge.
