# Sequence diagrams

One sequence diagram per member, each for a different use case from that member's use-case diagram. This file currently contains the Member 3 diagram; Members 1 and 2 add their own sections here.

## Grade quiz attempt — *owner: Anna Ndour, Member 3 (Grading & Results)*

**Use case:** Grade quiz attempt (auto-grading is described in `docs/use-cases.md`).
**Code:** `GradingService.gradeQuizAttempt` in `src/services/GradingService.ts`, called by the submit handler of `src/ui/GradingScreen.ts`. The same diagram is kept as Mermaid source in `docs/sequence-grade-quiz-attempt.mmd`.

```mermaid
sequenceDiagram
    autonumber
    actor T as Teacher
    participant UI as gradingScreen: GradingScreen
    participant GS as gradingService: GradingService
    participant AR as attemptRepository: Repository
    participant QR as quizRepository: Repository
    participant A as attempt: QuizAttempt
    participant QZ as quiz: Quiz
    participant Q as question: Question
    participant R as response: StudentResponse
    T->>UI: Enters the written grade and clicks "Save grade"
    UI->>GS: gradeQuizAttempt(teacherId, attemptId, essayGrades)
    GS->>AR: findById(attemptId)
    AR-->>GS: attempt
    break Attempt not found
        GS-->>UI: Throw "Attempt not found"
        UI-->>T: Display error
    end
    GS->>A: getQuizId()
    A-->>GS: quizId
    GS->>QR: findById(quizId)
    QR-->>GS: quiz
    break Quiz not found
        GS-->>UI: Throw "Quiz not found"
        UI-->>T: Display error
    end
    GS->>QZ: getTeacherId()
    QZ-->>GS: ownerTeacherId
    break Teacher unauthorized
        GS-->>UI: Throw "You are not authorized to grade this quiz."
        UI-->>T: Display refusal
    end
    GS->>A: getResponses()
    A-->>GS: responses
    loop Each response
        GS->>R: getQuestionId()
        R-->>GS: questionId
        GS->>QZ: getQuestion(questionId)
        QZ-->>GS: question
        GS->>Q: isManuallyGraded()
        Q-->>GS: true or false
        alt Written response pending and a mark was supplied
            GS->>R: getGradingStatus()
            R-->>GS: PENDING
            GS->>Q: grade(response, manualPoints)
            Q-->>GS: awardedPoints
            GS->>Q: getPoints()
            Q-->>GS: maximumPoints
            GS->>R: recordGrade(awardedPoints, maximumPoints)
        else Objective response or no mark supplied
            Note over GS,R: Objective grades were saved after student submission; no duplicate grading here.
        end
    end
    GS->>AR: save(attempt)
    AR-->>GS: saved
    GS->>A: getId()
    A-->>GS: attemptId
    GS->>A: calculateTotalScore()
    A-->>GS: totalScore
    GS->>A: getGradingStatus()
    A-->>GS: gradingStatus
    GS->>GS: new GradeResult(attemptId, totalScore, gradingStatus, message)
    GS-->>UI: GradeResult
    UI-->>T: Display status, total score and message
```

**Fragments used:** `break` (the three early refusals), `loop` (the `for (const response of attempt.getResponses())` in `GradingService`) and `alt` (written answer vs objective answer or no mark).

**Order of the last messages:** `GradingService` saves the attempt **before** building the result; then `toResult` asks `attempt.getId()`, `attempt.calculateTotalScore()` and `attempt.getGradingStatus()` and creates `GradeResult`. This matches `src/services/GradingService.ts`.

Every message in the diagram is a real method or call in the code: `findById`, `getQuizId`, `getTeacherId`, `getResponses`, `getQuestionId`, `getQuestion`, `isManuallyGraded`, `getGradingStatus`, `grade`, `getPoints`, `recordGrade`, `save`, `getId`, `calculateTotalScore`, `new GradeResult`. The screen is `GradingScreen`; the mark is typed into its form, no attempt selection is shown.
