# OOP principles

| # | Principle | Where | Why here |
|---|---|---|---|
| **P1** | Encapsulation | All fields are `private`. Rules: `src/domain/Question.ts:21-22`, `src/domain/Quiz.ts:66-76` & `109-116`, `src/domain/QuizAttempt.ts:73-79`, `src/domain/StudentResponse.ts:62-66`, `src/domain/WrittenQuestion.ts:21-23`, `src/services/GradingService.ts:46-48` | The class that owns the data refuses the forbidden action. A screen cannot set points, awarded marks or remove the last question. |
| **P2** | Inheritance | `src/domain/Question.ts:15` → `MCQQuestion.ts:4`, `TrueFalseQuestion.ts:4`, `ShortAnswerQuestion.ts:4`, `WrittenQuestion.ts:4`; `src/domain/User.ts:5` → `Student.ts:3`, `Teacher.ts:3`; `src/domain/StudentResponse.ts:12` → `TextResponse.ts:3`, `WrittenResponse.ts:3` | Real “is-a” kinds. The parent holds shared fields and rules; each child overrides only what differs. |
| **P3** | Polymorphism | `src/services/StudentQuizService.ts:72-73` (`question.grade(...)` and `response.applyGrade(...)`), `src/services/GradingService.ts:30,55-56`, `src/ui/StudentScreen.ts:85` (`question.getOptions()`), `src/app.ts:50` (`question.toRecord()`) | One call on mixed questions or responses; no `instanceof`, no `if` on the type. A new question kind is one new class. |
| **P4** | Abstraction | Abstract classes `Question.ts:15`, `StudentResponse.ts:12`, `User.ts:5`. Interfaces with 2+ implementations: `Repository.ts:3` implemented by `InMemoryRepository.ts:4` and `LocalStorageRepository.ts:5`; `Identifiable.ts:1` implemented by `Question`, `User`, `Quiz`, `QuizAttempt`, `StudentResponse` | A bare “question” cannot exist; `Repository<T>` hides whether data lives in memory or `localStorage`. |
| **P5** | Relationships | `Quiz.questions` (`Quiz.ts:10`), `QuizAttempt.responses` (`QuizAttempt.ts:14`), `GradingService` repositories (`GradingService.ts:9-10`) | A quiz **has** questions and an attempt **has** responses — has-a, not is-a. |
| **P6** | Generics | `Repository.ts:3`, `InMemoryRepository.ts:4`, `LocalStorageRepository.ts:5`, used with `User`, `Quiz` and `QuizAttempt` in `src/app.ts:132-138` | One generic interface and two generic implementations for three entity types; the compiler still knows what `findById` returns. |
| **P7** | Collections | `InMemoryRepository.ts:5,8` & `LocalStorageRepository.ts:9,19`: `Map<string, T>`; `StudentScreen.ts:9,16`: `Map<string, string>` | Lookup by id is direct and ids cannot appear twice; answers are looked up by question id while answering. |

All fields are written out and assigned in full constructors — no parameter properties.
