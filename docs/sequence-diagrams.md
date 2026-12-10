# Sequence diagrams

One sequence diagram per member, each for a different use case from that member's use-case diagram. This file currently contains the Member 3 diagram; Members 1 and 2 add their own sections here.

## Grade quiz attempt — *owner: Anna Ndour, Member 3 (Grading & Results)*

**Use case:** Grade quiz attempt (auto-grading is described in `docs/use-cases.md`).
**Code:** `GradingService.gradeQuizAttempt` in `src/services/GradingService.ts`, called by the submit handler of `src/ui/GradingScreen.ts`. The source is also kept at `docs/sequence-grade-quiz-attempt.mmd`.

```mermaid
sequenceDiagram
    autonumber
    actor T as Teacher
    participant UI as gradingScreen: GradeQuizScreen
    participant GS as gradingService: GradingService
    participant AR as attemptRepository: Repository
    participant QR as quizRepository: Repository
    participant A as attempt: QuizAttempt
    participant QZ as quiz: Quiz
    participant Q as question: Question
    participant R as response: StudentResponse
    T->>UI: Select submitted attempt and enter essay grades
    UI->>GS: gradeQuizAttempt(teacherId, attemptId, essayGrades)
    GS->>AR: findById(attemptId)
    AR-->>GS: attempt
    alt Attempt not found
        GS-->>UI: Throw "Attempt not found"
        UI-->>T: Display error
    else Attempt found
        GS->>A: getQuizId()
        A-->>GS: quizId
        GS->>QR: findById(quizId)
        QR-->>GS: quiz
        alt Quiz not found
            GS-->>UI: Throw "Quiz not found"
            UI-->>T: Display error
        else Quiz found
            GS->>QZ: getTeacherId()
            QZ-->>GS: ownerTeacherId
            alt Teacher unauthorized
                GS-->>UI: Throw authorization error
                UI-->>T: Display refusal
            else Teacher authorized
                GS->>A: getResponses()
                A-->>GS: responses
                loop Each response
                    GS->>R: getQuestionId()
                    R-->>GS: questionId
                    GS->>QZ: getQuestion(questionId)
                    QZ-->>GS: question
                    GS->>Q: isManuallyGraded()
                    Q-->>GS: true or false
                    alt Written response is pending and teacher supplied a mark
                        GS->>R: getGradingStatus()
                        R-->>GS: PENDING
                        GS->>Q: grade(response, manualPoints)
                        Q-->>GS: awardedPoints
                        GS->>R: recordGrade(awardedPoints, maximumPoints)
                    else Objective response or no mark supplied
                        Note over GS,R: Objective grades were saved after student submission; no duplicate grading here.
                    end
                end
                GS->>A: calculateTotalScore()
                A-->>GS: totalScore
                GS->>A: getGradingStatus()
                A-->>GS: gradingStatus
                GS->>AR: save(attempt)
                AR-->>GS: saved
                GS-->>UI: GradeResult
                UI-->>T: Display total score and grading status
            end
        end
    end
```

**Fragments used:** `alt` (the early `throw` paths and the written/objective branch) and `loop` (the `for (const response of attempt.getResponses())` in `GradingService`). A refused rule is shown in the first `alt`: an unauthorized teacher is refused by `src/services/GradingService.ts` before any response is changed, and `src/ui/GradingScreen.ts` displays the message.

Every message in this diagram is a real method: `findById`, `getQuizId`, `getTeacherId`, `getResponses`, `getQuestionId`, `getQuestion`, `isManuallyGraded`, `getGradingStatus`, `grade`, `recordGrade`, `calculateTotalScore`, `save`.
