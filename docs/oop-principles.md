# OOP principles

| # | Principle | Where | Why here |
|---|---|---|---|
| **P1** | Encapsulation | All fields are `private`/`protected`. Rules: `src/domain/Question.ts:10-11`, `src/domain/StudentResponse.ts:54-57`, `src/domain/WrittenQuestion.ts:22`, `src/domain/QuizAttempt.ts:73`, `src/domain/Quiz.ts:83`, `src/services/GradingService.ts:47` | The class that owns the data refuses the forbidden action. A screen cannot set points or awarded marks. |
| **P2** | Inheritance | `src/domain/Question.ts:4` → `MCQQuestion.ts:4`, `TrueFalseQuestion.ts:4`, `ShortAnswerQuestion.ts:4`, `WrittenQuestion.ts:4`; `src/domain/User.ts:5` → `Student.ts:3`, `Teacher.ts:3`; `src/domain/StudentResponse.ts:4` → `TextResponse.ts:3`, `WrittenResponse.ts:3` | Real “is-a” kinds. The parent holds shared fields and rules; each child overrides only what differs. |
| **P3** | Polymorphism | `src/services/StudentQuizService.ts:71-72` (`question.grade(...)` and `response.applyGrade(...)`), `src/services/GradingService.ts:30,55-56`, `src/domain/StudentResponse.ts:47` | One call on mixed questions; no `instanceof`, no `if` on the type. A new question kind is one new class. |
| **P4** | Abstraction | Abstract classes `Question.ts:4`, `StudentResponse.ts:4`, `User.ts:5`. Interface with 2+ implementations: `Identifiable.ts:1` (implemented by Question, Quiz, QuizAttempt, StudentResponse and User); `Repository.ts:3` is the storage boundary implemented by `InMemoryRepository` | A bare “question” cannot exist; `Repository<T>` hides how objects are stored. |
| **P5** | Relationships | `Quiz.questions` (`Quiz.ts:5`), `QuizAttempt.responses` (`QuizAttempt.ts:12`), `GradingService` repositories (`GradingService.ts:9-10`) | A quiz **has** questions and an attempt **has** responses — has-a, not is-a. |
| **P6** | Generics | `Repository.ts:3`, `InMemoryRepository.ts:4`, used with `Quiz`, `QuizAttempt` and `User` in `src/app.ts:26-28` | One repository class for three entity types; the compiler still knows what `findById` returns. |
| **P7** | Collections | `InMemoryRepository.ts:5,8`: `Map<string, T>`; `StudentScreen.ts:9`: `Map<string, string>` | Lookup by id is direct and ids cannot appear twice; answers are looked up by question id while typing. |

All fields are written out and assigned in full constructors — no parameter properties.
