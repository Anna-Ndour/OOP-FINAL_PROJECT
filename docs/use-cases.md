# Use cases — Member 3 (Grading & Results)

This member's use-case diagrams are kept by the member and are **not duplicated or changed** in this branch. The two use cases implemented by this module are described below; Members 1 and 2 keep their own diagrams and descriptions in their own sections.

## Grade objective answers

| | |
|---|---|
| **Primary actor** | Student (the submission triggers it through Member 2's service) |
| **Preconditions** | The attempt has been submitted and its quiz is stored |
| **Main success scenario** | 1. Member 2's submission service saves the attempt and calls `gradeObjectiveAnswers(attemptId)`. 2. The system finds the attempt, then its quiz. 3. For each response still pending, the system finds its question and asks it whether it is manually graded. 4. An objective question grades itself and the response records the points. 5. Written answers stay pending. 6. The attempt is saved and the score/status are returned |
| **Extensions** | **2a.** Attempt not found: the system refuses with a message. The use case ends. **2b.** Quiz not found: same. **3a.** Question not found: same. **4a.** A response is already graded: the system skips it, so no answer is graded twice |
| **Postconditions** | Every objective response is graded; written responses are still `PENDING` |

## Grade quiz attempt

| | |
|---|---|
| **Primary actor** | Teacher |
| **Preconditions** | The attempt exists and contains at least one written answer awaiting correction |
| **Main success scenario** | 1. The teacher selects a submitted attempt and enters marks for written answers. 2. The system looks up the attempt and its quiz. 3. The system checks that this teacher owns the quiz. 4. For each pending written answer with a mark supplied, the question checks the mark and the response records it. 5. The system calculates the total score and the grading status, saves the attempt and shows the result |
| **Extensions** | **2a.** Attempt not found: refusal message. **2b.** Quiz not found: refusal message. **3a.** Another teacher tries to grade: `"You are not authorized to grade this quiz."` **4a.** Mark below 0 or above the question's points: refusal message. **4b.** Answer already graded: skipped, never overwritten |
| **Postconditions** | The attempt has its final score and status `GRADED` (or `PARTIALLY_GRADED` if a written answer had no mark) |

**Sequence diagram:** `docs/sequence-diagrams.md` shows *Grade quiz attempt* (the only sequence diagram of this member), with its owner and code reference.
