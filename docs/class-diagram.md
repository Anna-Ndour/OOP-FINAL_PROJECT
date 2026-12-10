# Class diagram

One diagram for the integrated domain, services and storage. UI components are left out.

```mermaid
classDiagram
    direction TB

    class Identifiable {
        <<interface>>
        +getId() string
    }
    class QuestionOption {
        <<interface>>
        +value: string
        +label: string
    }
    class AnswerGrade {
        <<interface>>
        +graded: boolean
        +pointsEarned: number
        +status: "graded" | "awaiting_grade"
    }
    class Question {
        <<abstract>>
        -id: string
        -prompt: string
        -points: number
        +getId() string
        +getPrompt() string
        +getPoints() number
        +getOptions() QuestionOption[]
        +validate()* string | null
        +isManuallyGraded()* boolean
        +grade(answer: string, manualPoints?: number)* AnswerGrade
        +toRecord()* SerializedQuestion
    }
    class MCQQuestion {
        -choices: string[]
        -correctChoiceIndex: number
        +getChoices() string[]
        +getCorrectChoiceIndex() number
        +getOptions() QuestionOption[]
        +validate() string | null
        +isManuallyGraded() boolean
        +grade(answer: string) AnswerGrade
        +toRecord() SerializedQuestion
    }
    class TrueFalseQuestion {
        -correctAnswer: boolean | null
        +getCorrectAnswer() boolean | null
        +getOptions() QuestionOption[]
        +validate() string | null
        +isManuallyGraded() boolean
        +grade(answer: string) AnswerGrade
        +toRecord() SerializedQuestion
    }
    class ShortAnswerQuestion {
        -expectedAnswer: string
        +getExpectedAnswer() string
        +validate() string | null
        +isManuallyGraded() boolean
        +grade(answer: string) AnswerGrade
        +toRecord() SerializedQuestion
    }
    class WrittenQuestion {
        +validate() string | null
        +isManuallyGraded() boolean
        +grade(answer: string, manualPoints?: number) AnswerGrade
        +toRecord() SerializedQuestion
    }

    class User {
        <<abstract>>
        -id: string
        -name: string
        -email: string
        -password: string
        -role: "student" | "teacher"
        +getId() string
        +getName() string
        +getEmail() string
        +getRole() string
        +checkPassword(entered: string) boolean
    }
    class Student
    class Teacher

    class StudentResponse {
        <<abstract>>
        -id: string
        -questionId: string
        -responseText: string
        -awardedPoints: number | null
        +getId() string
        +getQuestionId() string
        +getResponseText() string
        +getResponse() string
        +getAwardedPoints() number | null
        +getGradingStatus() "PENDING" | "GRADED"
        +isGraded() boolean
        +applyGrade(grade: AnswerGrade) void
        +recordGrade(points: number, maximumPoints: number) void
        +toRecord() SerializedResponse
    }
    class TextResponse
    class WrittenResponse {
        +getWrittenAnswer() string
    }

    class Quiz {
        -id: string
        -teacherId: string
        -title: string
        -timeLimit: number
        -passingScore: number
        -questions: Question[]
        -published: boolean
        +getId() string
        +getTeacherId() string
        +getTitle() string
        +getTimeLimit() number
        +getPassingScore() number
        +setTimer(timeLimit: number) void
        +addQuestion(question: Question) void
        +updateDetails(title: string, timeLimit: number, passingScore: number) string | null
        +removeQuestion(questionId: string) string | null
        +getQuestions() Question[]
        +getQuestion(id: string) Question | undefined
        +getTotalPoints() number
        +publish() void
        +unpublish() void
        +isPublished() boolean
        +getDeadline(start: Date) Date
        +validateReady() string | null
    }
    class QuizAttempt {
        -id: string
        -studentId: string
        -quizId: string
        -deadline: Date
        -responses: StudentResponse[]
        -submitDate: Date | null
        +getId() string
        +getStudentId() string
        +getQuizId() string
        +getDeadline() Date
        +getSubmitDate() Date | null
        +isBeforeDeadline(today: Date) boolean
        +getResponses() StudentResponse[]
        +addResponse(response: StudentResponse) boolean
        +submit(today: Date) SubmitResult
        +calculateTotalScore() number
        +isFullyGraded() boolean
        +getGradingStatus() GradingStatus
    }
    class GradeResult {
        +attemptId: string
        +totalScore: number
        +gradingStatus: GradingStatus
        +message: string
    }

    class Repository~T~ {
        <<interface>>
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
        +delete(id: string) void
    }
    class InMemoryRepository~T~ {
        -entities: Map~string, T~
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
        +delete(id: string) void
    }
    class LocalStorageRepository~T~ {
        -storageKey: string
        -entities: Map~string, T~
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
        +delete(id: string) void
    }

    class QuizService {
        <<service>>
        -quizzes: Repository~Quiz~
        +createQuestion(input: QuestionInput) Question
        +createQuiz(teacherId, title, timeLimit, passingScore, inputs) CreateQuizResult
        +addQuestionToQuiz(quizId: string, input: QuestionInput) CreateQuizResult
        +editQuiz(quizId: string, title: string, timeLimit: number, passingScore: number) CreateQuizResult
        +removeQuestionFromQuiz(quizId: string, questionId: string) CreateQuizResult
        +publishQuiz(quizId: string) CreateQuizResult
        +getAllQuizzes() Quiz[]
    }
    class AuthService {
        <<service>>
        -users: Repository~User~
        +authenticate(email: string, password: string) AuthResult
    }
    class StudentQuizService {
        <<service>>
        -quizzes: Repository~Quiz~
        +getAvailableQuizzes() Quiz[]
        +accessQuiz(quiz: Quiz) AccessResult
        +createAttempt(studentId, quiz, startDate) QuizAttempt
        +createResponse(id, question, answer) StudentResponse
        +saveAnswer(attempt, response) boolean
        +submitQuiz(attempt, answers, today) SubmitResult
        +revealGradesAfterDeadline(attempt, today) RevealResult
        +giveZeroToMissingSubmissions(quiz, studentIds, attempts, today) string[]
    }
    class GradingService {
        <<service>>
        -quizRepository: Repository~Quiz~
        -attemptRepository: Repository~QuizAttempt~
        +gradeObjectiveAnswers(attemptId: string) GradeResult
        +gradeQuizAttempt(teacherId, attemptId, essayGrades) GradeResult
        +getResultForStudent(studentId, attemptId, today) StudentResult
    }

    Identifiable <|.. Question
    Identifiable <|.. User
    Identifiable <|.. Quiz
    Identifiable <|.. QuizAttempt
    Identifiable <|.. StudentResponse
    Question <|-- MCQQuestion
    Question <|-- TrueFalseQuestion
    Question <|-- ShortAnswerQuestion
    Question <|-- WrittenQuestion
    User <|-- Student
    User <|-- Teacher
    StudentResponse <|-- TextResponse
    StudentResponse <|-- WrittenResponse
    Repository <|.. InMemoryRepository
    Repository <|.. LocalStorageRepository
    Quiz "1" *-- "1..*" Question : questions
    QuizAttempt "1" *-- "0..*" StudentResponse : responses
    QuizAttempt "0..*" --> "1" Quiz : quizId
    QuizService "1" --> "1" Repository : quizzes
    AuthService "1" --> "1" Repository : users
    StudentQuizService "1" --> "1" Repository : quizzes
    GradingService "1" --> "2" Repository : quizzes, attempts
    GradingService ..> GradeResult : creates
    Question ..> AnswerGrade : returns
    Question ..> QuestionOption : returns
```

## Each relationship, and why

| Relationship | UML | Why |
|---|---|---|
| Question kinds → `Question` | Generalization | Each kind **is a** question; the parent owns id/prompt/points and forces `grade`, `validate`, `isManuallyGraded`, and `toRecord` |
| `Student`, `Teacher` → `User` | Generalization | Real roles; the parent holds identity and password checking |
| Response kinds → `StudentResponse` | Generalization | Both **are** responses; the parent owns the “graded once” rule |
| `InMemoryRepository`, `LocalStorageRepository` → `Repository` | Realization | Services depend on the `Repository<T>` interface, so storage can be in memory or persisted in `localStorage` |
| `Question`, `User`, `Quiz`, `QuizAttempt`, `StudentResponse` → `Identifiable` | Realization | Every entity stored in a `Repository<T>` guarantees `getId()` |
| `Quiz` — `Question`, `1` to `1..*` | Composition | A quiz is made of its questions and refuses to exist empty |
| `QuizAttempt` — `StudentResponse`, `1` to `0..*` | Composition | Responses belong to this attempt |
| `QuizAttempt` → `Quiz`, `0..*` to `1` | Association | Many attempts refer to one quiz |
| Services → `Repository`, `1` to `1` or `2` | Association | Each service holds the repositories it needs |
| `GradingService` ⇢ `GradeResult` | Dependency | It creates results via `toResult` and keeps no field of that type |
| `Question` ⇢ `AnswerGrade`, `QuestionOption` | Dependency | `grade` returns `AnswerGrade` and `getOptions` returns `QuestionOption[]` |
