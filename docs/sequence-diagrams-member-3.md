# Sequence diagram — Member 3 (Assietou Sy)

Extracted from the integrated project's docs/sequence-diagrams.md.

## 3. Grade a quiz attempt (Member 3 — Assietou Sy)

```mermaid
sequenceDiagram
    autonumber
    actor T as Teacher
    participant UI as screen: GradingScreen
    participant S as gradingService: GradingService
    participant AR as attempts: MySQLRepository
    participant QR as quizzes: MySQLRepository
    participant A as attempt: quizAttempt
    participant Qz as quiz: Quiz
    participant R as response: studentResponse

    T->>UI: Opens the grading screen
    UI->>S: getSubmittedAttempts()
    S->>AR: findAll()
    AR-->>S: attempts
    S-->>UI: submitted attempts

    loop Each written answer
        T->>UI: Enters a mark
        UI->>S: gradeWrittenResponse(attemptId, questionId, teacherId, points)
        S->>AR: findById(attemptId)
        AR-->>S: attempt
        S->>QR: findById(quizId)
        QR-->>S: quiz
        S->>Qz: getTeacherId()
        Qz-->>S: ownerId
        break Not the teacher of this quiz
            S-->>UI: false
            UI-->>T: Grading refused
        end
        S->>A: getResponses()
        A-->>S: responses
        S->>R: setAwardedPoints(points, maxPoints)
        alt Valid mark
            R-->>S: true
            S->>AR: save(attemptId, attempt)
            S-->>UI: true
            UI-->>T: Mark saved
        else Mark outside 0 to max points
            R-->>S: false
            S-->>UI: false
            UI-->>T: Grading refused
        end
    end

    UI->>S: getFinalScore(attemptId)
    S->>AR: findById(attemptId)
    AR-->>S: attempt
    S->>A: computeScore()
    A-->>S: total
    S-->>UI: score or undefined
    UI-->>T: Final score, or "not fully graded"
```

**Code:** `GradingService.getSubmittedAttempts`, `gradeWrittenResponse`, `getFinalScore`.

