# Class diagram

```mermaid
classDiagram
    direction TB

    class User {
        <<abstract>>
        #id: string
        #name: string
        #email: string
        +getId() string
        +getName() string
        +getEmail() string
        +getRole()* string
    }

    class Teacher {
        -department: string
        +getDepartment() string
        +getRole() string
    }

    class Student {
        -matricule: string
        +getMatricule() string
        +getRole() string
    }

    class authService {
        -users: Map~string, User~
        +authenticate(email: string) User | undefined
        +registerStudent(id: string, name: string, email: string, matricule: string) Student
        +registerTeacher(id: string, name: string, email: string, department: string) Teacher
    }

    class Repository~T~ {
        <<interface>>
        +save(id: string, entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
    }

    class MySQLRepository~T~ {
        -records: Map~string, T~
        +save(id: string, entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
    }

    class Gradable~T~ {
        <<interface>>
        +grade(response: T) number | undefined
    }

    class Question {
        <<abstract>>
        #id: string
        #prompt: string
        #points: number
        #format: string
        +getId() string
        +getPrompt() string
        +getPoints() number
        +getFormat() string
        +validate() boolean
        +isAutoGraded()* boolean
        +grade(response: studentResponse)* number | undefined
    }

    class answerOption {
        -id: string
        -label: string
        -isCorrect: boolean
        +getId() string
        +getLabel() string
        +isCorrectOption() boolean
    }

    class MCQQuestion {
        -options: answerOption[]
        +getOptions() answerOption[]
        +validate() boolean
        +isAutoGraded() boolean
        +grade(response: MCQResponse) number | undefined
    }

    class writtenQuestion {
        -rubric: string
        +getRubric() string
        +validate() boolean
        +isAutoGraded() boolean
        +grade(response: writtenResponse) number | undefined
    }

    class studentResponse {
        <<abstract>>
        #questionId: string
        #awardedPoints: number | undefined
        +getQuestionId() string
        +getAwardedPoints() number | undefined
        +isGraded() boolean
        +setAwardedPoints(points: number, maxPoints: number) boolean
    }

    class MCQResponse {
        -selectedOptionId: string
        +getSelectedOptionId() string
    }

    class writtenResponse {
        -answerText: string
        +getAnswerText() string
    }

    class Quiz {
        -id: string
        -teacherId: string
        -title: string
        -passingScore: number
        -timeLimitMinutes: number | undefined
        -deadline: Date
        -published: boolean
        -questions: Question[]
        +getId() string
        +getTeacherId() string
        +getTitle() string
        +getPassingScore() number
        +getTimeLimitMinutes() number | undefined
        +getDeadline() Date
        +isPublished() boolean
        +getQuestions() Question[]
        +getTotalPoints() number
        +addQuestion(question: Question) boolean
        +removeQuestion(questionId: string) boolean
        +publish() boolean
        +isAvailable(now: Date) boolean
    }

    class quizAttempt {
        -id: string
        -quizId: string
        -studentId: string
        -submitted: boolean
        -submittedAt: Date | undefined
        -responses: studentResponse[]
        +getId() string
        +getQuizId() string
        +getStudentId() string
        +isSubmitted() boolean
        +getSubmittedAt() Date | undefined
        +getResponses() studentResponse[]
        +recordResponse(response: studentResponse) boolean
        +submit(now: Date, deadline: Date) boolean
        +computeScore() number
    }

    class QuizService {
        -quizzes: Repository~Quiz~
        +createQuiz(id: string, teacherId: string, title: string, passingScore: number, deadline: Date, timeLimitMinutes?: number) Quiz | undefined
        +addQuestionToQuiz(quizId: string, question: Question) boolean
        +removeQuestionFromQuiz(quizId: string, questionId: string) boolean
        +publishQuiz(quizId: string) boolean
    }

    class StudentQuizService {
        -quizzes: Repository~Quiz~
        -attempts: Repository~quizAttempt~
        +getAvailableQuizzes(now: Date) Quiz[]
        +startAttempt(attemptId: string, quizId: string, studentId: string, now: Date) quizAttempt | undefined
        +recordAnswer(attemptId: string, response: studentResponse) boolean
        +submitAttempt(attemptId: string, now: Date) boolean
    }

    class GradingService {
        -quizzes: Repository~Quiz~
        -attempts: Repository~quizAttempt~
        +gradeWrittenResponse(attemptId: string, questionId: string, teacherId: string, points: number) boolean
        +getSubmittedAttempts() quizAttempt[]
        +getFinalScore(attemptId: string) number | undefined
    }

    %% GENERALIZATION
    User <|-- Teacher
    User <|-- Student
    Question <|-- MCQQuestion
    Question <|-- writtenQuestion
    studentResponse <|-- MCQResponse
    studentResponse <|-- writtenResponse

    %% REALIZATION
    Gradable <|.. MCQQuestion
    Gradable <|.. writtenQuestion
    Repository <|.. MySQLRepository

    %% COMPOSITION
    Quiz "1" *-- "0..*" Question : questions
    MCQQuestion "1" *-- "2..*" answerOption : options
    quizAttempt "1" *-- "0..*" studentResponse : responses

    %% ASSOCIATION
    quizAttempt "0..*" -- "1" Quiz : quizId
    quizAttempt "0..*" -- "1" Student : studentId
    QuizService -- Repository : quizzes
    StudentQuizService -- Repository : quizzes and attempts
    GradingService -- Repository : quizzes and attempts
    authService -- User : manages
```

## Why these relationships?

1. Generalization (Inheritance)
- Teacher and Student inherit from User.
- MCQQuestion and writtenQuestion inherit from Question.
- MCQResponse and writtenResponse inherit from studentResponse.
2. Realization (Interface Implementation)
- MCQQuestion and writtenQuestion implement the Gradable interface.
- MySQLRepository implements the Repository interface.
3. Composition
- A Quiz contains its Questions. Questions are part of the Quiz.
- An MCQQuestion contains its answerOptions.
- A quizAttempt contains its studentResponses.
4. Association
- A quizAttempt is associated with one Quiz and one Student.
- QuizService uses Repository to manage quizzes.
- StudentQuizService uses Repository to manage quizzes and attempts.
- GradingService uses Repository to manage quizzes and attempts.
- authService manages User objects.
