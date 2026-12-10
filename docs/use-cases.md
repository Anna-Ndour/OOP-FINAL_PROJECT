# Use cases

Three areas, one per member, at least two use cases each. The actors are **Teacher** and **Student**.

## Member 1 — Quiz management

![Quiz management use-case diagram](assets/uc-quiz-management.png)

| Use case | Sequence diagram |
|---|---|
| Create quiz | `sq-create-quiz.png` (asset) and the diagram in `sequence-diagrams.md` |
| Add question | described below |

**Create quiz**

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The teacher is on the Create quiz screen |
| **Main success scenario** | 1. The teacher enters a title, a time limit and a passing score. 2. The teacher adds one or more questions with points and, for auto-graded kinds, a correct answer. 3. The system validates each question and the quiz. 4. The system saves and publishes the quiz |
| **Extensions** | **2a.** A question is invalid (empty prompt, points ≤ 0, MCQ with < 2 choices or no valid correct answer): a message is shown. **3a.** No question or passing score above total: a message is shown |
| **Postconditions** | The quiz is stored, published and available to students |

**Add question**

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The quiz form is open |
| **Main success scenario** | 1. The teacher chooses a kind, types a prompt and points. 2. The system validates that kind's data and adds the question to the quiz |
| **Extensions** | **2a.** Validation fails: the reason is shown and nothing is added |
| **Postconditions** | The question is part of the quiz being created |

Source of the `usecase-beta` diagram:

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

## Member 2 — Examination

![Examination use-case diagram](assets/quiz-assessment.png)

| Use case | Sequence diagram |
|---|---|
| Take a quiz | yes, in `sequence-diagrams.md` |
| Submit answers | described below |

**Take a quiz**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | The student has an account and a quiz is published |
| **Main success scenario** | 1. The student logs in. 2. The system lists published quizzes. 3. The student selects one. 4. The system creates an attempt with a deadline. 5. The student answers the questions |
| **Extensions** | **2a.** Login refused: message. **3a.** No published quiz: message. **4a.** Quiz unavailable: message |
| **Postconditions** | An attempt exists with the student's answers |

**Submit answers**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | An attempt is open and answers exist |
| **Main success scenario** | 1. The student clicks Submit. 2. The system saves the responses and checks the deadline. 3. Objective answers are graded automatically; written answers stay pending. 4. The attempt is saved and a confirmation is shown |
| **Extensions** | **2a.** Deadline passed: the system records zero and shows a message |
| **Postconditions** | The attempt is submitted; the result is released only after the deadline |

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

## Member 3 — Grading & results

```text
usecase-beta
direction LR
actor Teacher
actor Student
systemBoundary "Quiz Platform: Grading & Results"
  Grade("Grade quiz attempt")
  View("View result")
end
Teacher --- Grade
Student --- View
```

| Use case | Sequence diagram |
|---|---|
| Grade quiz attempt | yes, in `sequence-diagrams.md` |
| View result | described below |

**Grade quiz attempt**

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | A submitted attempt exists |
| **Main success scenario** | 1. The teacher selects an attempt. 2. The system finds the attempt and quiz and checks ownership. 3. Objective answers are auto-graded once. 4. The teacher enters marks for written answers. 5. The system saves, computes the total and shows the status |
| **Extensions** | **2a.** Attempt or quiz missing: message. **3a.** Wrong teacher: refusal. **4a.** Mark outside 0…maximum or already graded: refusal |
| **Postconditions** | The attempt has its final score and status |

**View result**

| | |
|---|---|
| **Primary actor** | Student |
| **Preconditions** | The student has a submitted attempt and the deadline has passed |
| **Main success scenario** | 1. The student enters the attempt id. 2. The system checks ownership and the deadline. 3. The system shows the score and status |
| **Extensions** | **2a.** Attempt missing, not owned, or deadline not passed: a message is shown |
| **Postconditions** | Nothing changes in the system |
