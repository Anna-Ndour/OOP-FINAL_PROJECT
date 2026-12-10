import type { AuthService } from "../services/AuthService";
import type { StudentQuizService } from "../services/StudentQuizService";
import { TextResponse } from "../domain/TextResponse";
import type { QuizAttempt } from "../domain/QuizAttempt";
import type { Quiz } from "../Member1/src/domain/Quiz";
import type { Question } from "../Member1/src/domain/Question";

export class StudentScreen {
    private readonly auth: AuthService;
    private readonly quizService: StudentQuizService;
    private currentAttempt: QuizAttempt | null;
    private currentQuestions: Question[];
    private readonly answers: Map<string, string>;
    private currentUserID: string;

    constructor(auth: AuthService, quizService: StudentQuizService) {
        this.auth = auth;
        this.quizService = quizService;
        this.currentAttempt = null;
        this.currentQuestions = [];
        this.answers = new Map<string, string>();
        this.currentUserID = "";
    }

    render(container: HTMLElement): void {
        container.innerHTML = `
            <section class="student-screen">
              <h2>Take a quiz</h2>
              <div class="field">
                <label>Email: <input id="student-email" type="email" /></label>
                <label>Password: <input id="student-password" type="password" /></label>
                <button id="student-login" type="button">Log in</button>
              </div>
              <p id="student-message"></p>
              <div id="student-quizzes"></div>
              <div id="student-questions"></div>
              <button id="student-submit" type="button" hidden>Submit answers</button>
            </section>
        `;

        const loginButton = container.querySelector<HTMLButtonElement>("#student-login")!;
        const submitButton = container.querySelector<HTMLButtonElement>("#student-submit")!;

        loginButton.addEventListener("click", () => {
            const email = container.querySelector<HTMLInputElement>("#student-email")!.value;
            const password = container.querySelector<HTMLInputElement>("#student-password")!.value;
            const result = this.auth.authenticate(email, password);

            if (!result.ok) {
                this.showMessage(container, result.reason);
                return;
            }
            this.currentUserID = result.user.getId();
            this.showMessage(container, `Logged in as ${result.user.getName()}`);
            this.showQuizzes(container);
        });

        submitButton.addEventListener("click", () => this.submit(container));
    }

    private showMessage(container: HTMLElement, text: string): void {
        const message = container.querySelector<HTMLParagraphElement>("#student-message")!;
        message.textContent = text;
    }

    private showQuizzes(container: HTMLElement): void {
        const list = container.querySelector<HTMLDivElement>("#student-quizzes")!;
        const quizzes = this.quizService.getAvailableQuizzes();

        if (quizzes.length === 0) {
            list.innerHTML = "<p>No published quiz is available.</p>";
            return;
        }

        list.innerHTML =
            "<h3>Available quizzes</h3>" +
            quizzes
                .map(
                    (quiz) =>
                        `<button type="button" data-quiz-id="${quiz.getId()}">${quiz.getTitle()}</button>`
                )
                .join("");

        for (const button of list.querySelectorAll<HTMLButtonElement>("[data-quiz-id]")) {
            button.addEventListener("click", () => {
                const quiz = quizzes.find(
                    (item) => item.getId() === button.dataset.quizId
                );
                if (quiz !== undefined) {
                    this.openQuiz(container, quiz);
                }
            });
        }
    }

    private openQuiz(container: HTMLElement, quiz: Quiz): void {
        const access = this.quizService.accessQuiz(quiz);
        if (!access.ok) {
            this.showMessage(container, access.reason);
            return;
        }

        const today = new Date();
        this.currentAttempt = this.quizService.createAttempt(
            this.currentUserID,
            quiz,
            today
        );
        this.currentQuestions = access.questions;
        this.answers.clear();

        const area = container.querySelector<HTMLDivElement>("#student-questions")!;
        area.innerHTML = access.questions
            .map(
                (question, index) => `
                <div class="question">
                  <p>${index + 1}. ${question.getPrompt()} (${question.getPoints()} pts)</p>
                  <input type="text" data-question-id="${question.getId()}" placeholder="Your answer (MCQ: choice index, true/false or text)" />
                </div>
            `
            )
            .join("");

        for (const input of area.querySelectorAll<HTMLInputElement>("[data-question-id]")) {
            input.addEventListener("input", () => {
                const id = input.dataset.questionId;
                if (id !== undefined) {
                    this.answers.set(id, input.value);
                }
            });
        }

        container.querySelector<HTMLButtonElement>("#student-submit")!.hidden = false;
        this.showMessage(container, `Quiz "${quiz.getTitle()}" started.`);
    }

    private submit(container: HTMLElement): void {
        const attempt = this.currentAttempt;
        if (attempt === null) {
            this.showMessage(container, "Select a quiz first.");
            return;
        }

        let responseID = 1;
        const answers = this.currentQuestions.map((question) => ({
            question: question,
            response: new TextResponse(
                responseID++,
                this.answers.get(question.getId()) ?? ""
            ),
        }));

        // Diagram: "Save MCQ response" / "Save written response" happen
        // before "Submit answers". Without this, calculateTotalScore() sees
        // an empty attempt and the student always gets 0.
        for (const answer of answers) {
            this.quizService.saveAnswer(attempt, answer.response);
        }

        const result = this.quizService.submitQuiz(attempt, answers, new Date());

        container.querySelector<HTMLButtonElement>("#student-submit")!.hidden = true;

        if (!result.ok) {
            this.showMessage(container, `${result.reason} Score = 0.`);
            return;
        }
        this.showMessage(container, `Answers submitted. Score: ${result.totalScore}.`);
    }
}
