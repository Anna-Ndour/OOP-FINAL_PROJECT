# Architecture

## Layers

```text
ui/         screens (login, create quiz, manage, take quiz, grade, results).
            Shows data and sends actions to the services. Never mutates domain fields directly.
  ↓ calls
services/   authService, QuizService, StudentQuizService, GradingService.
            Orchestrate each use case step by step.
  ↓ uses
domain/     User hierarchy, Question hierarchy, Quiz, quizAttempt, responses, Gradable.
            All business rules live here (or in the service when several objects are needed).
  ↓ used by
storage/    Repository<T> interface and MySQLRepository<T> (in-memory Map, named after the class diagram).
```

## Rules of the layers

1. `domain/` imports nothing from `ui/` or `storage/`.
2. A rule is enforced in the domain class that owns the data (or in the service when it spans several objects). The UI may also disable a button, but the domain/service still refuses the action.
3. The UI never changes a domain object's private fields. It calls a service method and shows the result (success or refusal message).

## Path of one user action (publish a quiz)

1. Teacher clicks **Publish** on the create/manage screen (`ui`).
2. UI calls `quizService.publishQuiz(quizId)`.
3. `QuizService` loads the quiz from `MySQLRepository`, then calls `quiz.publish()`.
4. `Quiz.publish()` checks: non-empty title, at least one question, passing score between 0 and total points. If any rule fails it returns `false` and the quiz stays unpublished.
5. On success the service saves the quiz again and returns `true`.
6. UI shows “Quiz published” or “Publication refused”.

The same pattern is used for every use case: UI → service → domain rule → repository → back to UI with a clear message.
