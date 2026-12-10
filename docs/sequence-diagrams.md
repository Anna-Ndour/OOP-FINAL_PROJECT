# Sequence diagrams

One diagram per member, each for a different use case from that member's use-case diagram. Every message is a real method of the integrated code.

## 1. Create quiz — owner: Member 1

**Use case:** Create quiz. **Code:** `QuizService.createQuiz` in `src/services/QuizService.ts`, called by `src/ui/CreateQuizScreen.ts`.

```mermaid
sequenceDiagram
    autonumber
    actor T as Teacher
    participant UI as screen: CreateQuizScreen
    participant QS as quizService: QuizService
    participant Q as question: Question
    participant QZ as quiz: Quiz
    participant R as quizzes: Repository

    T->>UI: Enters title, time limit, passing score and questions, clicks "Create quiz"
    UI->>QS: createQuiz(teacherId, title, timeLimit, passingScore, questionInputs)
    create participant QZ as quiz: Quiz
    QS->>QZ: new Quiz(id, teacherId, title, timeLimit, passingScore)
    loop For each question input
        QS->>QS: createQuestion(input)
        QS->>Q: validate()
        Q-->>QS: null or reason
        break question invalid
            QS-->>UI: refused, reason
            UI-->>T: shows reason
        end
        QS->>QZ: addQuestion(question)
    end
    QS->>QZ: validateReady()
    QZ-->>QS: null or reason
    break quiz invalid
        QS-->>UI: refused, reason
        UI-->>T: shows reason
    end
    QS->>QZ: publish()
    QS->>R: save(quiz)
    QS-->>UI: ok, quiz
    UI-->>T: "Quiz created and published"
```

## 2. Take a quiz — owner: Member 2

**Use case:** Take a quiz. **Code:** `StudentQuizService` in `src/services/StudentQuizService.ts`, called by `src/ui/StudentScreen.ts`.

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as screen: StudentScreen
    participant Auth as auth: AuthService
    participant S as quizService: StudentQuizService
    participant A as attempt: QuizAttempt
    participant Q as question: Question
    participant R as response: StudentResponse

    Student->>UI: Enters email and password, clicks Log in
    UI->>Auth: authenticate(email, password)
    break Login refused
        Auth-->>UI: reason
        UI-->>Student: "Account not found" or "Access denied"
    end
    UI->>S: getAvailableQuizzes()
    UI->>S: accessQuiz(quiz)
    break Quiz not available
        S-->>UI: "This quiz is not available."
        UI-->>Student: reason
    end
    UI->>S: createAttempt(studentId, quiz, today)
    S-->>UI: attempt
    loop For each question
        UI->>Q: getOptions()
        Q-->>UI: choices or empty list
    end
    Student->>UI: Selects options or types answers, clicks Submit
    loop For each question
        UI->>S: createResponse(id, question, answer)
        S-->>UI: response
    end
    loop For each answer
        UI->>S: saveAnswer(attempt, response)
        S->>A: addResponse(response)
    end
    UI->>S: submitQuiz(attempt, answers, today)
    S->>A: submit(today)
    break Deadline passed
        Note over S: Records zero via saveZeroGrade callback
        S-->>UI: refused, totalScore = 0
        UI-->>Student: reason + "Score = 0."
    end
    loop For each answer
        S->>R: getResponse()
        S->>Q: grade(answer)
        Q-->>S: AnswerGrade
        S->>R: applyGrade(AnswerGrade)
    end
    S->>A: calculateTotalScore()
    Note over S: Saves attempt via saveAttempt callback
    S-->>UI: ok, totalScore
    UI-->>Student: "Answers submitted. Result available after the deadline."
```

## 3. Grade quiz attempt — owner: Member 3

**Use case:** Grade quiz attempt. **Code:** `GradingService.gradeQuizAttempt` in `src/services/GradingService.ts`, called by `src/ui/GradingScreen.ts`.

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

    T->>UI: Enters the written grade and clicks "Save written grades"
    UI->>GS: gradeQuizAttempt(teacherId, attemptId, essayGrades)
    GS->>AR: findById(attemptId)
    break Attempt not found
        GS-->>UI: Throw "Attempt not found."
        UI-->>T: Display error
    end
    GS->>A: getQuizId()
    GS->>QR: findById(quizId)
    break Quiz not found
        GS-->>UI: Throw "Quiz not found."
        UI-->>T: Display error
    end
    GS->>QZ: getTeacherId()
    break Teacher unauthorized
        GS-->>UI: Throw "You are not authorized to grade this quiz."
        UI-->>T: Display refusal
    end
    GS->>A: getResponses()
    loop Each response
        GS->>R: getQuestionId()
        GS->>QZ: getQuestion(questionId)
        GS->>Q: isManuallyGraded()
        alt Written response pending and a mark was supplied
            GS->>R: isGraded()
            GS->>Q: grade(response, manualPoints)
            Q-->>GS: AnswerGrade
            GS->>Q: getPoints()
            Q-->>GS: maximumPoints
            GS->>R: recordGrade(points, maximumPoints)
        else Objective response or no mark supplied
            Note over GS,R: Objective grades were saved after submission; no duplicate grading here.
        end
    end
    GS->>AR: save(attempt)
    GS->>GS: toResult(attempt, "Teacher grading saved.")
    GS->>A: getId()
    GS->>A: calculateTotalScore()
    GS->>A: getGradingStatus()
    GS-->>UI: GradeResult
    UI-->>T: Display status, total score and message
```

**Fragments used across the three diagrams:** `loop`, `break`, `alt`. Each matches a `for`, an early `return`/`throw` or an `if` in the code.
