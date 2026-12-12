# Member 1 — Anna Ndour (Quiz management)

## Area

Create, edit, add/remove questions, validate and publish quizzes.

## Use-case diagram

![Quiz management](assets/uc-quiz-management.png)

(Image kept as-is from the repository.)

## Use-case description — Create quiz

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The teacher is signed in |
| **Main success scenario** | 1. Teacher enters title, passing score, deadline (and optional time limit). 2. System creates the quiz. 3. Teacher adds one or more valid questions. 4. Teacher publishes. |
| **Extensions** | **2a.** Empty title / negative score / id already used → refusal message. **3a.** Invalid question → refusal. **4a.** No question or passing score out of range → publication refused. |
| **Postconditions** | Published quiz is available to students. |

## Sequence diagram

Owner: **Anna Ndour**

(See `docs/sequence-diagrams.md` section 1 — Create a quiz.)

## Matching code

- `src/services/QuizService.ts` — `createQuiz`, `addQuestionToQuiz`, `removeQuestionFromQuiz`, `publishQuiz`, `editQuiz`
- `src/domain/Quiz.ts` — `addQuestion`, `removeQuestion`, `publish`, `update`, `validate` rules
- `src/domain/MCQQuestion.ts`, `src/domain/writtenQuestion.ts` — `validate`
