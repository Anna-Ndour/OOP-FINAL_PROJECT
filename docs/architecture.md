# Architecture — Member 3 (Grading & Results)

## The layers

```mermaid
flowchart TB
    subgraph UI["ui/"]
        GS["GradeQuizScreen<br/>reads what the teacher typed, shows the result"]
    end
    subgraph SV["services/"]
        GSVC["GradingService<br/>one method per use case"]
    end
    subgraph DOM["domain/"]
        D["Question, ObjectiveQuestion, WrittenQuestion<br/>StudentResponse, MCQResponse, WrittenResponse<br/>Quiz, QuizAttempt, GradeResult"]
    end
    subgraph ST["storage/"]
        R["Repository interface + InMemoryRepository"]
    end
    UI -->|calls| SV
    SV -->|uses| DOM
    SV -->|uses| ST
```

The arrows show **who knows whom**: each layer only uses the layers below it. Nothing points back up — `domain/` imports nothing from `ui/` or `storage/`, and it has no DOM or UI library. `src/app.ts` is the only file that creates the repositories and the service.

| Layer | Folder | Its job | It must not |
|---|---|---|---|
| **UI** | `src/ui/` | Show data, read the mark typed by the teacher, call **one** service method per action, show the result or the refusal message | Check a grading rule or change a domain field |
| **Services** | `src/services/` | Find the attempt and the quiz, check ownership, ask the questions and responses to grade themselves, save the attempt | Store a rule that belongs to one domain object |
| **Domain** | `src/domain/` | The grading objects and **all their rules** (G1–G5 in `INTEGRATION_NOTES.md`) | Import from `ui/`, `storage/` or any UI library |
| **Storage** | `src/storage/` | Keep objects and find them by id behind `Repository<T>` | Contain a grading rule |

## The path of one click

The teacher enters `8` for the written question and clicks **Save grade**:

1. **UI.** The submit handler in `src/ui/GradingScreen.ts` calls `gradingService.gradeQuizAttempt("teacher-001", "attempt-001", { "q-2": 8 })`. It checks nothing itself.
2. **Service.** `GradingService.gradeQuizAttempt` finds the attempt with `attemptRepository.findById`, then the quiz with `quizRepository.findById`, then refuses if `quiz.getTeacherId() !== teacherId`.
3. **Domain.** For each response, the service asks `question.isManuallyGraded()`. For the written question, `question.grade(response, 8)` checks that `8` is between `0` and `10`, and `response.recordGrade` enforces that the answer is not graded twice.
4. **Back.** `attempt.calculateTotalScore()` sums the awarded points, `attempt.getGradingStatus()` reports `GRADED`, and the service saves the attempt and returns a `GradeResult`.
5. **UI.** The screen shows the status and total score, or the reason when a rule was refused.

**Why the layers are worth it:** the rules are written once in the domain. Replacing the in-memory repository with browser `localStorage` would mean a second class implementing `Repository<T>` and one line changed in `src/app.ts`; the domain and services would not change.
