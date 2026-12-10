# Quiz Management (Member 1)

## Rules

| # | Rule |
|---|---|
| R1 | A quiz must have a non-empty title and at least 1 question |
| R2 | Every question must have a non-empty prompt and `points > 0`, and the passing score must be between `0` and total points |
| R3 | MCQ, True/False, and Short Answer questions require a predefined correct answer (auto-graded); Written questions have no predefined answer and await manual teacher grading |
| R4 | An MCQ must have at least 2 choices and exactly 1 valid correct answer |
| R5 | A teacher can choose an optional time limit; when `timeLimit` reaches `0`, the quiz closes (unanswered questions receive `0` points) |
| R6 | A quiz starts unpublished (`published = false`); to publish, it must be valid and any `deadline` must be in the future. Once `now >= deadline`, the quiz is closed |

## 1. Use-Case Diagram

![Use-case diagram: Quiz Management](uc-quiz-management.png)

```text
usecase-beta
direction LR
actor Teacher
systemBoundary "Quiz Platform: Quiz Management"
  Create("Create quiz")
  AddQ("Add question")
  Edit("Edit quiz")
  RemoveQ("Remove question")
  Publish("Publish quiz")
end
Teacher --- Create
Teacher --- AddQ
Teacher --- Edit
Teacher --- RemoveQ
Teacher --- Publish
```

### Use-Case Description: Create quiz

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The teacher is on the Create Quiz screen |
| **Main success scenario** | 1. The teacher enters a quiz title, an optional time limit, a passing score (grading scale), and one or more questions (MCQ, True/False, Short answer, or Written), each with its point value and predefined correct answer (for auto-graded types). 2. The system validates each question according to its type (including points > 0 and predefined answer where required). 3. The system verifies that the quiz contains at least 1 question. 4. The system saves the quiz in the repository and confirms creation. |
| **Extensions** | **2a.** A question is invalid (e.g., points <= 0, an MCQ has fewer than 2 choices or no/more than 1 correct answer, or a True/False or Short answer has no predefined correct answer): the system shows the validation error. The use case ends. **3a.** The quiz has no questions: the system refuses creation with `"A quiz must have at least 1 question"`. The use case ends. |
| **Postconditions** | The new quiz is saved in the system with its questions, point values, passing score, predefined answers, and optional timer |

---

## 2. Sequence Diagram

### Create quiz

**Use case:** Create quiz

```mermaid
sequenceDiagram
    actor T as Teacher
    participant UI as screen: CreateQuizScreen
    participant S as quizService: QuizService
    participant QN as question: Question
    participant R as quizzes: QuizRepository

    T->>UI: enters title, timeLimit, passingScore, and questions (with points & predefined answers), clicks "Create Quiz"
    UI->>S: createQuiz(teacherId, title, timeLimit, passingScore, questionInputs)

    create participant Q as quiz: Quiz
    S->>Q: new Quiz(id, teacherId, title, timeLimit, passingScore)

    opt timeLimit > 0
        Q->>Q: setTimer(timeLimit)
    end

    loop for each input in questionInputs
        S->>QN: createQuestion(input)
        Note over QN: Question stores points & predefined correctAnswer (for MCQ, T/F, ShortAnswer)
        QN->>QN: validate()
        break question is invalid (e.g. points <= 0, missing predefined answer, or MCQ has < 2 choices / > 1 correct answer)
            S-->>UI: refused, reason
            UI-->>T: shows validation error
        end
        S->>Q: addQuestion(question)
    end

    S->>Q: validateReady()
    Q-->>S: result
    break quiz has no questions (at least 1 required)
        S-->>UI: refused, "A quiz must have at least 1 question"
        UI-->>T: shows the reason
    end

    S->>R: save(quiz)
    R-->>S: saved
    S-->>UI: ok, quiz
    UI-->>T: "Quiz created successfully"
```

**Code:** `QuizService.createQuiz` in `src/services/QuizService.ts`, called by the click handler of `src/ui/CreateQuizScreen.ts`.
