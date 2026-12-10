import type { AppServices } from "./AppServices";
import type { QuizAttempt } from "../domain/QuizAttempt";

export class GradingScreen {
  private readonly services: AppServices;

  public constructor(services: AppServices) {
    this.services = services;
  }

  public render(root: HTMLElement): void {
    const attempts = this.services.attempts.findAll();
    root.innerHTML = `
      <section class="card">
        <p class="eyebrow">TEACHER · GRADING</p>
        <h2>Grade a quiz attempt</h2>
        <div class="row">
          <label>Teacher ID<input id="grading-teacher" value="teacher-001" /></label>
          <label>Attempt<select id="attempt-select">${attempts
            .map((attempt) => `<option value="${attempt.getId()}">${attempt.getId()} · ${attempt.getStudentId()} (${attempt.getGradingStatus()})</option>`)
            .join("")}</select></label>
        </div>
        <div class="actions">
          <button type="button" id="auto-grade" class="secondary">Auto-grade objective answers</button>
          <button type="button" id="save-grades">Save written grades</button>
        </div>
        <div id="responses"></div>
        <p id="grading-message" class="message" aria-live="polite"></p>
      </section>
    `;
    const teacherInput = root.querySelector<HTMLInputElement>("#grading-teacher")!;
    const select = root.querySelector<HTMLSelectElement>("#attempt-select")!;
    const responses = root.querySelector<HTMLElement>("#responses")!;
    const message = root.querySelector<HTMLElement>("#grading-message")!;

    const show = (): void => {
      const attempt = this.services.attempts.findById(select.value);
      if (!attempt) return;
      const quiz = this.services.quizService.getAllQuizzes().find((item) => item.getId() === attempt.getQuizId());
      if (!quiz) return;
      responses.innerHTML = attempt.getResponses()
        .map((response) => {
          const question = quiz.getQuestion(response.getQuestionId());
          const prompt = question?.getPrompt() ?? response.getQuestionId();
          const max = question?.getPoints() ?? 0;
          const manual = question?.isManuallyGraded() ?? false;
          const status = response.getGradingStatus();
          return `<div class="response-row">
            <div><strong>${prompt}</strong><br /><span class="hint">${response.getResponseText()}</span></div>
            <div>${manual
              ? `<input type="number" min="0" max="${max}" step="0.5" value="0" data-question-id="${response.getQuestionId()}" ${status === "GRADED" ? "disabled" : ""} /> / ${max}`
              : `${status === "GRADED" ? `${response.getAwardedPoints()} / ${max}` : "auto-grade pending"}`}</div>
          </div>`;
        })
        .join("");
    };
    select.addEventListener("change", show);
    show();

    const run = (action: (attemptId: string) => void): void => {
      try {
        action(select.value);
        show();
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : String(error);
      }
    };
    root.querySelector<HTMLButtonElement>("#auto-grade")!.addEventListener("click", () => {
      run((id) => {
        const result = this.services.grading.gradeObjectiveAnswers(id);
        message.textContent = `Status: ${result.gradingStatus}. Total: ${result.totalScore} points.`;
      });
    });
    root.querySelector<HTMLButtonElement>("#save-grades")!.addEventListener("click", () => {
      run((id) => {
        const grades: Record<string, number> = {};
        responses.querySelectorAll<HTMLInputElement>("[data-question-id]").forEach((input) => {
          if (!input.disabled) grades[input.dataset.questionId ?? ""] = Number(input.value);
        });
        const result = this.services.grading.gradeQuizAttempt(teacherInput.value.trim(), id, grades);
        message.textContent = `Status: ${result.gradingStatus}. Total: ${result.totalScore} points.`;
      });
    });
  }
}
