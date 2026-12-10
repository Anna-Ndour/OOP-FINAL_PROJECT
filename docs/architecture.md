# Architecture

## The layers

```mermaid
flowchart TB
    subgraph UI["ui/"]
        S1["CreateQuizScreen · ManageQuizScreen · StudentScreen<br/>GradingScreen · ResultScreen · AppShell"]
    end
    subgraph SV["services/"]
        S2["QuizService · AuthService<br/>StudentQuizService · GradingService"]
    end
    subgraph DOM["domain/"]
        S3["Question kinds · Quiz · User kinds<br/>StudentResponse kinds · QuizAttempt · GradeResult"]
    end
    subgraph ST["storage/"]
        S4["Repository interface<br/>InMemoryRepository · LocalStorageRepository"]
    end
    UI -->|calls| SV
    SV -->|uses| DOM
    SV -->|uses| ST
```

Each layer uses only the layers below it. `domain/` imports nothing from `ui/` or `storage/` and has no DOM library. `src/app.ts` is the only file that creates repositories, services and sample data.

| Layer | Folder | Job | Must not |
|---|---|---|---|
| UI | `src/ui/` | Show data, read what the user typed, call one service method per action, show the result or refusal | Check a rule or change a domain field |
| Services | `src/services/` | Run a use case: find objects, ask them to act, in order | Hold a rule that belongs to one object |
| Domain | `src/domain/` | Business objects and all their rules | Import UI or storage |
| Storage | `src/storage/` | Keep objects behind `Repository<T>` and find them by id | Contain a business rule |

## Path of one click

The teacher enters `8` for the written question and clicks **Save written grades** in `GradingScreen`:

1. The screen reads the mark and calls `gradingService.gradeQuizAttempt(teacherId, attemptId, grades)`. It checks nothing.
2. `GradingService` finds the attempt and quiz through the repositories, and refuses if `quiz.getTeacherId()` is not `teacherId`.
3. For each pending written response, `question.grade(response.getResponse(), 8)` validates the mark, and `response.recordGrade(...)` enforces “graded once, within maximum”.
4. The service calls `attemptRepository.save(attempt)` **before** building the result, then `toResult(...)` asks `getId()`, `calculateTotalScore()` and `getGradingStatus()` and creates `GradeResult`.
5. The screen shows the status and total score, or the refusal message.

`users` uses `InMemoryRepository<User>`, while `quizzes` and `attempts` use `LocalStorageRepository<T>` so quizzes, submissions and grades survive page refreshes.
