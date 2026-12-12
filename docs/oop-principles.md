# OOP principles (P1–P7)

| # | Principle | Where in the code | Why |
|---|---|---|---|
| **P1** | Encapsulation | `Quiz.publish()`, `Quiz.addQuestion()`, `quizAttempt.submit()`, `studentResponse.setAwardedPoints()`, `MCQQuestion.validate()` | Fields are private/protected. Rules (published quiz cannot change, deadline, points range, one correct MCQ option) are enforced inside the class that owns the data. |
| **P2** | Inheritance | `Teacher` / `Student` extend `User`; `MCQQuestion` / `writtenQuestion` extend `Question`; `MCQResponse` / `writtenResponse` extend `studentResponse` | Real “is-a” relationships. Each child overrides behaviour (`getRole`, `grade`, `isAutoGraded`, `validate`). |
| **P3** | Polymorphism | `StudentQuizService.submitAttempt` calls `question.grade(response)` on a list of mixed `Question` objects | No `if` on type and no `instanceof` at the call site. Each concrete question answers in its own way (MCQ returns points, written returns `undefined`). |
| **P4** | Abstraction | Abstract class `User`, `Question`, `studentResponse`; interfaces `Repository<T>`, `Gradable<T>` | Abstract classes force subclasses to implement role/grading behaviour. Interfaces hide the concrete storage and the grading algorithm from the services. |
| **P5** | Relationships | `Quiz` *-- `Question` (composition); `MCQQuestion` *-- `answerOption`; `quizAttempt` *-- `studentResponse`; association `quizAttempt` → `Quiz` / `Student` | Composition for ownership; association by id for attempts that reference a quiz and a student. |
| **P6** | Generics | `Repository<T>`, `MySQLRepository<T>`, `Gradable<T>` used with `Quiz`, `quizAttempt`, `MCQResponse`, `writtenResponse` | Same repository code works for quizzes and for attempts; Gradable is specialised per response type. |
| **P7** | Collections | `Map<string, User>` in `authService`; `Map<string, T>` in `MySQLRepository` | Lookup by email / id is O(1) and clearer than scanning an array. |
