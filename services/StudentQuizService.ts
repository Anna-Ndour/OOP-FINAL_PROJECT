import type { Quiz } from "../Member1/src/domain/Quiz";
import type { Question } from "../Member1/src/domain/Question";
import type { Repository } from "../Member1/src/storage/Repository";

import { QuizAttempt } from "../domain/QuizAttempt";
import type { StudentResponse } from "../domain/StudentResponse";
import { TextResponse } from "../domain/TextResponse";
import { WrittenResponse } from "../domain/WrittenResponse";

export type AccessResult =
    | { ok: true; questions: Question[] }
    | { ok: false; reason: string };

export type SubmitResult =
    | { ok: true; totalScore: number }
    | { ok: false; reason: string; totalScore: number };

export type RevealResult =
    | { ok: true; grades: number[] }
    | { ok: false; reason: string };

export type ZeroResult =
    | { ok: true; zeroedStudentIDs: string[] }
    | { ok: false; reason: string };

export class StudentQuizService {
    private readonly quizzes: Repository<Quiz>;
    private readonly saveAttempt: (attempt: QuizAttempt) => void;
    private readonly saveZeroGrade: (
        studentID: string,
        quizID: string,
        grade: number
    ) => void;
    private nextAttemptNumber: number;

    constructor(
        quizzes: Repository<Quiz>,
        saveAttempt: (attempt: QuizAttempt) => void,
        saveZeroGrade: (
            studentID: string,
            quizID: string,
            grade: number
        ) => void
    ) {
        this.quizzes = quizzes;
        this.saveAttempt = saveAttempt;
        this.saveZeroGrade = saveZeroGrade;
        this.nextAttemptNumber = 1;
    }

    // Diagram: "Get published quizzes". Quiz.isPublished() now exists in
    // Member 1's code (her patch), so no local Set is needed anymore.
    getAvailableQuizzes(): Quiz[] {
        return this.quizzes.findAll().filter((quiz) => quiz.isPublished());
    }

    // Diagram: "Select a quiz" -> check availability -> display questions.
    accessQuiz(quiz: Quiz): AccessResult {
        if (!quiz.isPublished()) {
            return { ok: false, reason: "This quiz is not available." };
        }
        return { ok: true, questions: quiz.getQuestions() };
    }

    // Diagram: "Save response" for each question. The question says whether
    // it waits for the teacher, so no instanceof and no if on the type.
    createResponse(responseID: number, question: Question, answer: string): StudentResponse {
        const probe = question.grade("");
        return probe.status === "awaiting_grade"
            ? new WrittenResponse(responseID, answer)
            : new TextResponse(responseID, answer);
    }

    // Diagram: "Create quiz attempt". The deadline comes from the time limit
    // of Member 1's Quiz (getTimeLimit(), in minutes; 0 means no limit).
    createAttempt(studentID: string, quiz: Quiz, startDate: Date): QuizAttempt {
        const minutes = quiz.getTimeLimit();
        const deadline = minutes > 0
            ? new Date(startDate.getTime() + minutes * 60 * 1000)
            : new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000);

        return new QuizAttempt(
            this.nextAttemptNumber++,
            studentID,
            quiz.getId(),
            startDate,
            deadline
        );
    }

    // Diagram: "Save MCQ response" / "Save written response".
    saveAnswer(attempt: QuizAttempt, response: StudentResponse): boolean {
        return attempt.addResponse(response);
    }

    // Diagram: "Submit answers" -> check deadline -> grade -> confirm.
    submitQuiz(
        attempt: QuizAttempt,
        answers: { question: Question; response: StudentResponse }[],
        today: Date
    ): SubmitResult {
        // Rule 1 (R1): the attempt itself checks the deadline and refuses a
        // late submission with a message (see QuizAttempt.submit).
        const submission = attempt.submit(today);
        if (!submission.ok) {
            // Rule 5 (R5): "Students who did not submitted before the deadline
            // get zero." Applied here for a student who submitted too late.
            this.saveZeroGrade(attempt.getStudentID(), attempt.getQuizID(), 0);
            return {
                ok: false,
                reason: submission.reason,
                totalScore: 0,
            };
        }

        for (const answer of answers) {
            // Rule 2 (R2): "MCQ are automatically graded after submission."
            // P3: one polymorphic call, no instanceof and no if on the type.
            // MCQ, True/False and Short Answer grade themselves here.
            // Rule 3 (R3): "Written waits for the teacher's correction."
            // WrittenQuestion returns status "awaiting_grade", so applyGrade()
            // leaves it pending; the teacher grades it later in WrittenResponse.
            const grade = answer.question.grade(answer.response.getResponse());
            answer.response.applyGrade(grade);
        }

        const totalScore = attempt.calculateTotalScore();
        this.saveAttempt(attempt);
        return { ok: true, totalScore: totalScore };
    }

    // Rule 4 (R4): "Correct answers are visible only after the deadline."
    // Applied here: nothing is revealed while isBeforeDeadline() is true.
    // No answer key is ever exposed, because Member 1's Question has no
    // getCorrectAnswer().
    revealGradesAfterDeadline(attempt: QuizAttempt, today: Date): RevealResult {
        if (attempt.isBeforeDeadline(today)) { // Rule 4: refused before deadline
            return {
                ok: false,
                reason: "Grades are available only after the deadline.",
            };
        }
        return {
            ok: true,
            grades: attempt.getResponses().map((response) => response.getAwardedPoints()),
        };
    }

    // Rule 5 (R5): "Students who did not submitted before the deadline get zero."
    // Applied here: only an assigned student with no submitted attempt is given
    // zero (the assigned list also includes students who never started).
    giveZeroToMissingSubmissions(
        quiz: Quiz,
        assignedStudentIDs: string[],
        attempts: QuizAttempt[],
        deadline: Date,
        today: Date
    ): ZeroResult {
        if (today < deadline) { // Rule 4: no result before the deadline
            return {
                ok: false,
                reason:
                    "Missing-submission grades can only be assigned after the deadline.",
            };
        }

        const zeroedStudentIDs: string[] = [];
        for (const studentID of assignedStudentIDs) {
            // Rule 5: filter by THIS student, so one student's submission
            // cannot hide another student's missing submission.
            const submitted = attempts.some(
                (attempt) =>
                    attempt.getStudentID() === studentID &&
                    attempt.getSubmitDate() !== null
            );
            if (!submitted) {
                this.saveZeroGrade(studentID, quiz.getId(), 0); // Rule 5: zero
                zeroedStudentIDs.push(studentID);
            }
        }
        return { ok: true, zeroedStudentIDs: zeroedStudentIDs };
    }
}
