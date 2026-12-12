# Sequence diagrams

## 1. Create a quiz (Member 1 — Anna Ndour)

```mermaid
sequenceDiagram
    autonumber
    actor T as Teacher
    participant UI as screen: CreateQuizScreen
    participant S as quizService: QuizService
    participant R as quizzes: MySQLRepository
    participant Q as question: Question

    T->>UI: Enters title, passing score, deadline and questions
    UI->>S: createQuiz(id, teacherId, title, passingScore, deadline, timeLimitMinutes)
    S->>R: findById(id)
    R-->>S: undefined
    break ID already used, empty title or negative passing score
        S-->>UI: undefined
        UI-->>T: Quiz refused
    end
    create participant Qz as quiz: Quiz
    S->>Qz: new Quiz(id, teacherId, title, passingScore, deadline, timeLimitMinutes)
    S->>R: save(id, quiz)
    S-->>UI: quiz

    loop Each question
        UI->>Q: new MCQQuestion(...) or new writtenQuestion(...)
        UI->>S: addQuestionToQuiz(id, question)
        S->>R: findById(id)
        R-->>S: quiz
        S->>Qz: addQuestion(question)
        Qz->>Q: validate()
        Q-->>Qz: true or false
        alt Question accepted
            Qz-->>S: true
            S->>R: save(id, quiz)
            S-->>UI: true
        else Invalid or duplicate question
            Qz-->>S: false
            S-->>UI: false
            UI-->>T: Question refused
        end
    end

    T->>UI: Clicks "Publish"
    UI->>S: publishQuiz(id)
    S->>R: findById(id)
    R-->>S: quiz
    S->>Qz: publish()
    alt At least one question and valid passing score
        Qz-->>S: true
        S->>R: save(id, quiz)
        S-->>UI: true
        UI-->>T: Quiz published
    else Rule refused
        Qz-->>S: false
        S-->>UI: false
        UI-->>T: Publication refused
    end
```

**Code:** `QuizService.createQuiz`, `addQuestionToQuiz`, `publishQuiz`.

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
    S-->>UI: true
    UI-->>St: Answers submitted
```

**Code:** `authService.authenticate`, `StudentQuizService.getAvailableQuizzes`, `startAttempt`, `recordAnswer`, `submitAttempt`.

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
