# Sequence diagram — Member 1 (Anna Ndour)

Extracted from the integrated project's docs/sequence-diagrams.md.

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

