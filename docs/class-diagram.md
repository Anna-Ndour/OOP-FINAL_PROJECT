# Class diagram — Member 3 (Grading & Results)

Only the domain, services and storage classes of this member's module are shown. UI components are left out, as required.

```mermaid
classDiagram
    direction TB

    class Identifiable {
        <<interface>>
        +getId() string
    }

    class GradingStatus {
        <<union>>
        PENDING
        PARTIALLY_GRADED
        GRADED
    }

    class Question {
        <<abstract>>
        -id: string
        -prompt: string
        -points: number
        +getId() string
        +getPrompt() string
        +getPoints() number
        +isManuallyGraded()* boolean
        +grade(response: StudentResponse, manualPoints?: number)* number | null
    }
    class ObjectiveQuestion {
        -correctAnswer: string
        +isManuallyGraded() boolean
        +grade(response: StudentResponse) number
    }
    class WrittenQuestion {
        +isManuallyGraded() boolean
        +grade(response: StudentResponse, manualPoints?: number) number | null
    }

    class StudentResponse {
        <<abstract>>
        -awardedPoints: number | null
        -id: string
        -questionId: string
        -responseText: string
        +getId() string
        +getQuestionId() string
        +getResponseText() string
        +getResponse() string
        +getAwardedPoints() number | null
        +getGradingStatus() "PENDING" | "GRADED"
        +isGraded() boolean
        +applyGrade(result: AutoGradeResult) void
        +recordGrade(points: number, maximumPoints: number) void
    }
    class MCQResponse {
        -selectedOptionId: string
        +getSelectedOptionId() string
    }
    class WrittenResponse {
        +getWrittenAnswer() string
    }

    class Quiz {
        -id: string
        -teacherId: string
        -title: string
        -questions: Question[]
        +getId() string
        +getTeacherId() string
        +getTitle() string
        +getQuestion(questionId: string) Question | undefined
        +getQuestions() Question[]
        +getTotalPoints() number
        +createDemoQuiz() Quiz
    }
    class QuizAttempt {
        -id: string
        -quizId: string
        -studentId: string
        -responses: StudentResponse[]
        +getId() string
        +getQuizId() string
        +getQuizID() string
        +getStudentId() string
        +getStudentID() string
        +getResponses() StudentResponse[]
        +calculateTotalScore() number
        +isFullyGraded() boolean
        +getGradingStatus() GradingStatus
        +createDemoAttempt(quizId: string) QuizAttempt
    }
    class GradeResult {
        -attemptId: string
        -totalScore: number
        -gradingStatus: GradingStatus
        -message: string
    }

    class Repository~T~ {
        <<interface>>
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
        +delete(id: string) void
    }
    class InMemoryRepository~T~ {
        -items: Map~string, T~
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
        +delete(id: string) void
    }

    class GradingService {
        <<service>>
        -quizRepository: Repository~Quiz~
        -attemptRepository: Repository~QuizAttempt~
        +gradeObjectiveAnswers(attemptId: string) GradeResult
        +gradeQuizAttempt(teacherId: string, attemptId: string, essayGrades: Record~string, number~) GradeResult
        -toResult(attempt: QuizAttempt, message: string) GradeResult
    }

    Identifiable <|.. Question
    Identifiable <|.. Quiz
    Identifiable <|.. QuizAttempt
    Identifiable <|.. StudentResponse
    Question <|-- ObjectiveQuestion
    Question <|-- WrittenQuestion
    StudentResponse <|-- MCQResponse
    StudentResponse <|-- WrittenResponse
    Repository <|.. InMemoryRepository

    Quiz "1" *-- "1..*" Question : questions
    QuizAttempt "1" *-- "0..*" StudentResponse : responses
    QuizAttempt "0..*" --> "1" Quiz : quizId
    GradingService "1" --> "1" Repository : quizRepository
    GradingService "1" --> "1" Repository : attemptRepository
    GradingService ..> GradeResult : creates
    Question ..> StudentResponse : grades
```

## Each relationship, and why

| Relationship | UML | Why this one |
|---|---|---|
| `ObjectiveQuestion`, `WrittenQuestion` → `Question` | Generalization | Both **are** questions. The parent holds id/prompt/points and forces each child to answer `isManuallyGraded()` and `grade()`. |
| `MCQResponse`, `WrittenResponse` → `StudentResponse` | Generalization | Both **are** student responses. The parent owns the stored answer, awarded points and the “graded once” rule. |
| `Question`, `Quiz`, `QuizAttempt`, `StudentResponse` → `Identifiable` | Realization | All four have a string `getId()`, so the generic repository can store them. |
| `InMemoryRepository` → `Repository` | Realization | The service knows only the interface; another storage class can replace it without touching the domain. |
| `Quiz` ◇— `Question`, `1` to `1..*` | Composition | A quiz is made of its questions; it refuses to exist with none. |
| `QuizAttempt` ◇— `StudentResponse`, `1` to `0..*` | Composition | The responses belong to this attempt and are graded through it. |
| `QuizAttempt` → `Quiz`, `0..*` to `1` | Association | Many attempts refer to one quiz; only the attempt holds the quiz id. |
| `GradingService` → `Repository`, `1` to `1` (twice) | Association | The service holds one repository for quizzes and one for attempts. |
| `GradingService` ⇢ `GradeResult` | Dependency | The service creates `GradeResult` objects but keeps no field of that type. |
| `Question` ⇢ `StudentResponse` | Dependency | A question receives a response as a parameter of `grade()` and does not keep it. |

`GradeResult`, `GradingStatus` and `AutoGradeResult` are types, not classes with behaviour; `GradingStatus` is shown for readability.
