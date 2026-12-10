|\#|Rule|
|---|---|
|R1|The submission of quizzes before the deadline is mandatory|
|R2|MCQ are automatically graded after submission|
|R3|Written waits for the teacher's correction|
|R4|Correct answers are visible only after the deadline|
|R5|Students who did not submitted before the deadline get zero|

### 1.1 The use-case diagrams
|Member|Use-case diagram|Use cases|Sequence diagram|
|---|---|---|---|
|Student 2|Examination|Take a quiz/exam; Submit answers|Take a quiz/exam|

**Student 2 — Examination**
 
![Use-case diagram: Lending](quizAssessment.png)

### 1.2 Drawing it with Mermaid
```text
usecase-beta
direction LR
actor Student
systemBoundary "Quiz assessment System"
  Add1("Take a quiz")
  Add2("Submit Answers")
end
Student --- Add1
Student --- Add2
```

### 1.3 Use-case descriptions

One description for each use case that has a sequence diagram (section 4), written by the member who owns it.

**Take a Quiz**

|||
|---|---|
|**Primary actor**|Student|
|**Preconditions**|The quiz must be available.|
|**Main success scenario**|1\. The student opens the list of available quizzes. 2. The system published quizzes and their deadlines. 3. The student selects a quiz. 4. The system checks that whether the deadline has passed. 5. If the deadline has not passed, the system displays the quiz questions. 6. The student answers wheter MCQ or written based on the format. 7. The system stores the student's responses in the current quiz attemp. 8. The student proceeds to submit the answers |
|**Extensions**|**2a.** No Published quiz is available: the system displays a message. The use case ends. **3a.** The quiz deadline has passed before submission: the system refuses the submission, records a score of 0 and shows a message. The use case ends. |
|**Postconditions**|The quiz attempt is created and the student's responses are stored. The attemp is ready for submission.|

## 4\. Sequence Diagrams (model for `docs/sequence-diagrams.md`)

### 4.1 Quiz assessment System — *owner: student 2 (Quiz assessment)*


```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as screen: StudentScreen
    participant Auth as auth: AuthService
    participant DB as users: MySQLRepository
    participant S as quizService: StudentQuizService
    participant A as attempt: QuizAttempt
    participant Q as question: Question
    participant R as response: StudentResponse

    Student->>UI: Enters email and password, clicks Log in
    UI->>Auth: authenticate(email, password)
    Auth->>DB: findByEmail(email)
    DB-->>Auth: user
    break Login refused
        Auth-->>UI: reason
        UI-->>Student: "Account not found" or "Access denied"
    end
    UI-->>Student: Logged in

    UI->>S: getAvailableQuizzes()
    S-->>UI: published quizzes
    UI->>S: accessQuiz(quiz)
    break Quiz not available
        S-->>UI: "This quiz is not available."
        UI-->>Student: reason
    end
    S-->>UI: questions
    UI->>S: createAttempt(studentID, quiz, today)
    S-->>UI: attempt

    Student->>UI: Types answers (no response created yet)
    Student->>UI: Clicks Submit
    loop For each question
        UI->>S: createResponse(responseID, question, answer)
        S-->>UI: response
    end
    loop For each answer
        UI->>S: saveAnswer(attempt, response)
        S->>A: addResponse(response)
    end
    UI->>S: submitQuiz(attempt, answers, today)
    S->>A: submit(today)
    alt Submitted before deadline
        loop For each answer
            S->>R: getResponse()
            S->>Q: grade(answer)
            Q-->>S: GradeResult
            S->>R: applyGrade(GradeResult)
        end
        S->>A: calculateTotalScore()
        S->>S: this.saveAttempt(attempt)
        S-->>UI: ok, totalScore
        UI-->>Student: "Answers submitted. Result available after the deadline."
    else Deadline has passed
        S->>S: this.saveZeroGrade(studentID, quizID, 0)
        S-->>UI: refused, score = 0
        UI-->>Student: reason + "Score = 0."
    end
```

**Où est chaque ligne dans le code :**

| Message du diagramme | Fichier et méthode |
|---|---|
| `authenticate(email, password)` | `services/AuthService.ts` — `authenticate` |
| `findByEmail(email)` | `storage/MySQLRepository.ts` — `findByEmail` |
| `getAvailableQuizzes()` | `services/StudentQuizService.ts` — `getAvailableQuizzes` |
| `accessQuiz(quiz)` | `services/StudentQuizService.ts` — `accessQuiz` |
| `createAttempt(...)` | `services/StudentQuizService.ts` — `createAttempt` |
| `createResponse(...)` | `services/StudentQuizService.ts` — `createResponse` |
| `saveAnswer(...)` | `services/StudentQuizService.ts` — `saveAnswer` |
| `addResponse(...)` | `domain/QuizAttempt.ts` — `addResponse` (R1) |
| `submitQuiz(...)` | `services/StudentQuizService.ts` — `submitQuiz` |
| `submit(today)` | `domain/QuizAttempt.ts` — `submit` (R1) |
| `getResponse()` | `domain/StudentResponse.ts` — `getResponse` |
| `grade(answer)` | `Member1/src/domain/Question.ts` — `grade` (R2/R3) |
| `applyGrade(GradeResult)` | `domain/StudentResponse.ts` — `applyGrade` (R2/R3) |
| `calculateTotalScore()` | `domain/QuizAttempt.ts` — `calculateTotalScore` (R3) |
| `this.saveAttempt(attempt)` | `services/StudentQuizService.ts` — callback `saveAttempt` |
| `this.saveZeroGrade(...)` | `services/StudentQuizService.ts` — callback `saveZeroGrade` (R5) |

R4 est codée dans `StudentQuizService.revealGradesAfterDeadline(...)` mais pas encore appelée par l’écran : ce branchement se fera dans `main`. Le score n’est donc pas montré à la soumission ; l’écran affiche seulement la confirmation.

## 3\. Class Diagram
```mermaid
classDiagram
    direction TB
    class User {
        <<abstract>>
        #string name
        #string email
        -string password
        +login()
        +logout()
    }
    
    class Teacher {
        -string teacherID
        +createQuiz()
        +manageQuiz()
        +gradeResponse()
    }

    class Student {
        -string studentID
        +takeQuiz()
        +submitResponse()
    }

    class authService {
        +authenticate(email,password) User
        +register(user)
    }

    class MySQLRepository {
        <<generic T>>
        +save(entity)
        findById(id) T
        +findAll() T[]
        +delete(id)
    }

    class Quiz {
        -int quizID
        -string title
        -boolean isPublished
        +addQuestion(question)
        +removeQuestion(questionID)
        +publish()
    }

    class quizAttempt {
        -int quizID
        -Date startDate
        -Date submitDate
        -float totalScore
        +submit()
        +calculateTotalScore()
    }

    class Gradable~T~ {
        <<interface>>
        +grade(response) float
    }

    class Question {
        #int id
        #string statement
        #float points
        +getStatement()
        +calculateGrade()
    }

    class MCQQuestion {
        -AnswerOption[] options
        -int correctOptionID
        +calculateGrade()
    }

    class writtenQuestion {
        -string expectedAnswer
        +calculateGrade()
    }

    class studentResponse {
        <<abstract>>
        #int responseID
        #string responseText
        #float awardedPoints
        +getResponse()
    }

    class answerOption {
        -int optionID
        -string text
        -boolean isCorrect
    }

    class MCQResponse {
        -int selectedOptionID
    }

    class writtenResponse {
        -string writtenAnswer
        -boolean isGraded
    }

    authService ..> User : authenticates
    MySQLRepository ..> User : persists
    User <|-- Teacher
    User <|-- Student
    Teacher "1" o-- "0..*" Quiz : manages
    Teacher "1" -- "0..*" writtenResponse : corrects
    Quiz "1" *-- "1..*" Question : contains
    Quiz "1" -- "0..*" quizAttempt : has
    Question <|-- MCQQuestion
    Question "1" -- "0..*" studentResponse : answered by
    Question <|-- writtenQuestion
    MCQQuestion "1" *-- "2..*" answerOption : contains
    Gradable <-- MCQQuestion 
    Gradable <-- writtenQuestion
    studentResponse <|-- MCQResponse
    studentResponse <|-- writtenResponse
    Student "1" -- "0..*" quizAttempt : takes
    quizAttempt "1" *-- "0..*" studentResponse : contains

```
