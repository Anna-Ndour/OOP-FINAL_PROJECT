# Use cases

Three areas, one per member. Actors: **Teacher** and **Student**.

Use-case diagram images are kept as-is from the repository:

- `docs/assets/uc-quiz-management.png` (Member 1)
- `docs/assets/quiz-assessment.png` (Member 2)
- `docs/assets/uc-grading-results.png` (Member 3)

## Member 1 — Quiz management (Anna Ndour)

![Quiz management use-case diagram](assets/uc-quiz-management.png)

| Use case | Where in the UI | Sequence diagram |
|---|---|---|
| Create quiz | Create quiz screen | sequence-diagrams.md §1 |
| Add question | Create / Manage screens | — |
| Edit quiz | Manage screen | — |
| Remove question | Manage screen | — |
| Publish quiz | Create / Manage screens | — |

**Create quiz**

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The teacher is signed in |
| **Main success scenario** | 1. Teacher enters title, passing score, deadline (and optional time limit). 2. System creates the quiz. 3. Teacher adds one or more valid questions. 4. Teacher publishes. |
| **Extensions** | **2a.** Empty title / negative score / id already used → refusal message. **3a.** Invalid question (empty prompt, points ≤ 0, MCQ with &lt; 2 options or ≠ 1 correct) → refusal. **4a.** No question or passing score out of range → publication refused. |
| **Postconditions** | Published quiz is available to students. |

## Member 2 — Examination (Nafissatou Dioud)

![Examination use-case diagram](assets/quiz-assessment.png)

| Use case | Where in the UI | Sequence diagram |
|---|---|---|
| Take a quiz | Student screen | sequence-diagrams.md §2 |
| Submit answers | Student screen | — |

**Take a quiz**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | Student account exists; at least one published quiz is still before its deadline |
| **Main success scenario** | 1. Student logs in. 2. System lists available quizzes. 3. Student starts an attempt. 4. Student records answers. |
| **Extensions** | **1a.** Unknown email → “Account not found”. **3a.** Quiz unavailable or already attempted → attempt refused. |
| **Postconditions** | An open attempt exists with the student’s answers. |

**Submit answers**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | An open attempt exists |
| **Main success scenario** | 1. Student submits. 2. System checks deadline. 3. MCQ answers are auto-graded; written answers stay pending. |
| **Extensions** | **2a.** Deadline passed or already submitted → refusal. |
| **Postconditions** | Attempt is submitted; objective questions are graded. |

## Member 3 — Grading & results (Assietou Sy)

![Grading and results use-case diagram](assets/uc-grading-results.png)

| Use case | Where in the UI | Sequence diagram |
|---|---|---|
| Grade quiz attempt | Grading screen | sequence-diagrams.md §3 |
| View result | Results screen | — |

**Grade quiz attempt**

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | A submitted attempt exists |
| **Main success scenario** | 1. Teacher opens the attempt. 2. System verifies ownership. 3. Teacher enters marks for written answers. 4. System saves and computes final score when complete. |
| **Extensions** | **2a.** Wrong teacher → refusal. **3a.** Mark outside 0…max or already graded → refusal. |
| **Postconditions** | Written answers are graded; final score available when every response is graded. |

**View result**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | Student has a submitted attempt |
| **Main success scenario** | 1. Student opens My results. 2. System shows score if fully graded, otherwise “Awaiting full grade”. |
| **Extensions** | — |
| **Postconditions** | Nothing changes in the system. |
