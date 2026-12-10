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
|**Extensions**|**2a.** No Published quiz is available: the system displays a message. The use case ends. **3a.** The quiz deadline has passed: the system does not allow the student to start the quiz.The use case ends. |
|**Postconditions**|The quiz attempt is created and the student's responses are stored. The attemp is ready for submission.|

## 4\. Sequence Diagrams (model for `docs/sequence-diagrams.md`)

### 4.1 Quiz assessment System — *owner: student 2 (Quiz assessment)*


```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as screen: StudentScreen
    participant Auth as auth: AuthService
    participant S as quizService: StudentQuizService
    participant Attempt as attempt: QuizAttempt

    Student->>UI: enters email and password
    UI->>Auth: authenticate(email, password)
    Auth-->>UI: ok or reason
    UI-->>Student: login successful / reason

    Student->>UI: opens the quiz list
    UI->>S: getAvailableQuizzes()
    S-->>UI: quizzes where isPublished() is true
    UI-->>Student: displays available quizzes

    Student->>UI: selects a quiz
    UI->>S: accessQuiz(quiz)
    S-->>UI: questions or "This quiz is not available."
    UI-->>Student: displays questions or reason

    UI->>S: createAttempt(studentID, quiz, today)
    S-->>UI: attempt

    loop for each question
        Student->>UI: types an answer
        UI->>S: createResponse(responseID, question, answer)
        S-->>UI: response
        UI->>S: saveAnswer(attempt, response)
        S->>Attempt: addResponse(response)
    end

    Student->>UI: clicks Submit
    UI->>S: submitQuiz(attempt, answers, today)
    S->>Attempt: submit(today)
    Note over S: question.grade() + response.applyGrade()

    alt submitted before deadline
        S->>Attempt: calculateTotalScore()
        S-->>UI: ok, totalScore
        UI-->>Student: shows confirmation; result available after the deadline
    else deadline has passed
        S-->>UI: refused, score = 0
        UI-->>Student: displays score = 0
    end
```

**Où est chaque ligne dans le code :**

| Message du diagramme | Fichier et méthode |
|---|---|
| `authenticate(email, password)` | `services/AuthService.ts` — `authenticate` |
| `getAvailableQuizzes()` | `services/StudentQuizService.ts` — `getAvailableQuizzes` |
| `accessQuiz(quiz)` | `services/StudentQuizService.ts` — `accessQuiz` |
| `createAttempt(...)` | `services/StudentQuizService.ts` — `createAttempt` |
| `createResponse(...)` | `services/StudentQuizService.ts` — `createResponse` (written vs objective response) |
| `saveAnswer(...)` | `services/StudentQuizService.ts` — `saveAnswer` |
| `addResponse(...)` | `domain/QuizAttempt.ts` — `addResponse` (R1) |
| `submitQuiz(...)` | `services/StudentQuizService.ts` — `submitQuiz` |
| `submit(today)` | `domain/QuizAttempt.ts` — `submit` (R1) |
| `calculateTotalScore()` | `domain/QuizAttempt.ts` — `calculateTotalScore` (R3) |
| score = 0 | `services/StudentQuizService.ts` — `saveZeroGrade(...)` (R5) |
| `question.grade()` + `applyGrade()` | `Question.ts` de Member 1 + `domain/StudentResponse.ts` (R2/R3) |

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