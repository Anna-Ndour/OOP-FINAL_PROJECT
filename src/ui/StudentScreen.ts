import type { AppServices } from "./AppServices";
import type { QuizAttempt } from "../domain/QuizAttempt";
import type { Question } from "../domain/Question";

export class StudentScreen {
  private readonly services: AppServices;
  private currentAttempt: QuizAttempt | null;
  private currentQuestions: Question[];
  private readonly answers: Map<string, string>;
  private currentUserId: string;

  public constructor(services: AppServices) {
    this.services = services;
    this.currentAttempt = null;
    this.currentQuestions = [];
    this.answers = new Map<string, string>();
    this.currentUserId = "";
  }

  public render(root: HTMLElement): void {
    root.innerHTML = `
      <section class="card">
        <p class="eyebrow">STUDENT · EXAMINATION</p>
        <h2>Take a quiz</h2>
        <div class="row">
          <label>Email<input id="student-email" type="email" value="student@example.com" /></label>
          <label>Password<input id="student-password" type="password" value="pass" /></label>
        </div>
        <button type="button" id="student-login">Log in</button>
        <p id="student-message" class="message" aria-live="polite"></p>
        <div id="student-quizzes"></div>
        <div id="student-questions"></div>
        <button type="button" id="student-submit" hidden>Submit answers</button>
      </section>
    `;
    const message = root.querySelector<HTMLElement>("#student-message")!;
    const submitButton = root.querySelector<HTMLButtonElement>("#student-submit")!;

    root.querySelector<HTMLButtonElement>("#student-login")!.addEventListener("click", () => {
      const email = root.querySelector<HTMLInputElement>("#student-email")!.value;
      const password = root.querySelector<HTMLInputElement>("#student-password")!.value;
      const login = this.services.auth.authenticate(email, password);
      if (!login.ok) {
        message.textContent = login.reason;
        return;
      }
      this.currentUserId = login.user.getId();
      message.textContent = `Logged in as ${login.user.getName()}.`;
      this.showQuizzes(root, message);
    });

    submitButton.addEventListener("click", () => this.submit(root, message, submitButton));
  }

  private showQuizzes(root: HTMLElement, message: HTMLElement): void {
    const list = root.querySelector<HTMLElement>("#student-quizzes")!;
    const quizzes = this.services.studentQuiz.getAvailableQuizzes();
    if (quizzes.length === 0) {
      list.innerHTML = "<p class='hint'>No published quiz is available.</p>";
      return;
    }
    list.innerHTML = "<h3>Available quizzes</h3>" + quizzes
      .map((quiz) => `<button type="button" class="quiz-choice" data-quiz-id="${quiz.getId()}">${quiz.getTitle()} · ${quiz.getTotalPoints()} pts</button>`)
      .join("");
    list.querySelectorAll<HTMLButtonElement>("[data-quiz-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const quiz = quizzes.find((item) => item.getId() === button.dataset.quizId);
        if (quiz !== undefined) this.openQuiz(root, message, quiz);
      });
    });
  }

  private openQuiz(root: HTMLElement, message: HTMLElement, quiz: import("../domain/Quiz").Quiz): void {
    const access = this.services.studentQuiz.accessQuiz(quiz);
    if (!access.ok) {
      message.textContent = access.reason;
      return;
    }
    this.currentAttempt = this.services.studentQuiz.createAttempt(this.currentUserId, quiz, new Date());
    this.currentQuestions = access.questions;
    this.answers.clear();
    const area = root.querySelector<HTMLElement>("#student-questions")!;
    area.innerHTML = this.currentQuestions
      .map((question, index) => {
        const options = question.getOptions();
        const inputHtml =
          options.length > 0
            ? `<div class="option-list">${options
                .map(
                  (option) => `
                  <label class="option-item">
                    <input type="radio" name="q-${question.getId()}" data-question-id="${question.getId()}" value="${option.value}" />
                    <span>${option.label}</span>
                  </label>`
                )
                .join("")}</div>`
            : `<input type="text" data-question-id="${question.getId()}" placeholder="Your answer" />`;
        return `
          <div class="question-block">
            <p><strong>${index + 1}. ${question.getPrompt()}</strong> <span class="hint">(${question.getPoints()} pts)</span></p>
            ${inputHtml}
          </div>`;
      })
      .join("");
    area.querySelectorAll<HTMLInputElement>("[data-question-id]").forEach((input) => {
      const eventName = input.type === "radio" ? "change" : "input";
      input.addEventListener(eventName, () => {
        const id = input.dataset.questionId;
        if (id !== undefined) this.answers.set(id, input.value);
      });
    });
    root.querySelector<HTMLButtonElement>("#student-submit")!.hidden = false;
    message.textContent = `Quiz "${quiz.getTitle()}" started. Deadline: ${this.currentAttempt.getDeadline().toLocaleTimeString()}.`;
  }

  private submit(root: HTMLElement, message: HTMLElement, button: HTMLButtonElement): void {
    const attempt = this.currentAttempt;
    if (attempt === null) {
      message.textContent = "Select a quiz first.";
      return;
    }
    let index = 1;
    const answers = this.currentQuestions.map((question) => ({
      question,
      response: this.services.studentQuiz.createResponse(
        `R-${index++}`,
        question,
        this.answers.get(question.getId()) ?? ""
      )
    }));
    for (const answer of answers) this.services.studentQuiz.saveAnswer(attempt, answer.response);
    const result = this.services.studentQuiz.submitQuiz(attempt, answers, new Date());
    button.hidden = true;
    message.textContent = result.ok
      ? "Answers submitted. Result available after the deadline."
      : `${result.reason} Score = ${result.totalScore}.`;
  }
}
