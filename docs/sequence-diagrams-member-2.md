# Sequence diagram — Member 2 (Nafissatou Diouf)

Extracted from the integrated project's docs/sequence-diagrams.md.

## 2. Take a quiz (Member 2 — Nafissatou Dioud)

```mermaid
sequenceDiagram
    autonumber
    actor St as Student
    participant UI as screen: StudentScreen
    participant Au as auth: authService
    participant S as quizService: StudentQuizService
    participant QR as quizzes: MySQLRepository
    participant AR as attempts: MySQLRepository
    participant Q as question: Question
    participant R as response: studentResponse

    St->>UI: Enters email and clicks "Log in"
    UI->>Au: authenticate(email)
    Au-->>UI: user or undefined
    break Account not found
        UI-->>St: Account not found
    end
    UI->>S: getAvailableQuizzes(now)
    S->>QR: findAll()
    QR-->>S: quizzes
    S-->>UI: available quizzes

    St->>UI: Chooses a quiz
    UI->>S: startAttempt(attemptId, quizId, studentId, now)
    S->>QR: findById(quizId)
    QR-->>S: quiz
    S->>AR: findAll()
    AR-->>S: attempts
    break Quiz not available or already attempted
        S-->>UI: undefined
        UI-->>St: Attempt refused
    end
    create participant A as attempt: quizAttempt
    S->>A: new quizAttempt(attemptId, quizId, studentId)
    S->>AR: save(attemptId, attempt)
    S-->>UI: attempt

    loop Each answer
        St->>UI: Answers the question
        UI->>S: recordAnswer(attemptId, response)
        S->>AR: findById(attemptId)
        AR-->>S: attempt
        S->>A: recordResponse(response)
        A-->>S: true
        S->>AR: save(attemptId, attempt)
        S-->>UI: true
    end

    St->>UI: Clicks "Submit"
    UI->>S: submitAttempt(attemptId, now)
    S->>AR: findById(attemptId)
    AR-->>S: attempt
    S->>QR: findById(quizId)
    QR-->>S: quiz
    S->>A: submit(now, deadline)
    break Deadline passed or already submitted
        A-->>S: false
        S-->>UI: false
        UI-->>St: Submission refused
    end
    A-->>S: true
    loop Each question with an answer
        S->>A: getResponses()
        A-->>S: responses
        S->>Q: grade(response)
        Q-->>S: points or undefined
        opt Points returned (MCQ)
            S->>R: setAwardedPoints(points, maxPoints)
        end
    end
    S->>AR: save(attemptId, attempt)
    opt After the deadline
        S->>S: giveZeroToMissingSubmissions(quiz, students, attempts, now)
    end
    S-->>UI: true
    UI-->>St: Answers submitted
    opt After the deadline
        UI->>S: revealCorrectAnswers(now)
        S->>S: revealCorrectAnswers(quiz, now)
        S-->>UI: correct answers or undefined
    end
```

**Code:** `authService.authenticate`, `StudentQuizService.getAvailableQuizzes`, `startAttempt`, `recordAnswer`, `submitAttempt`, `giveZeroToMissingSubmissions`, `revealCorrectAnswers`.

**Rules shown here:** R1 (`submit`), R2 (`grade` + `setAwardedPoints`), R3 (`writtenQuestion.grade` returns `undefined`), R4 (`revealCorrectAnswers` after the deadline), R5 (`giveZeroToMissingSubmissions` after the deadline).

