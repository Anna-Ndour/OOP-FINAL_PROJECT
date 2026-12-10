import type { AppServices } from "./AppServices";

export class ResultScreen {
  private readonly services: AppServices;

  public constructor(services: AppServices) {
    this.services = services;
  }

  public render(root: HTMLElement): void {
    const attempts = this.services.attempts.findAll();
    const attemptOptions = attempts
      .map(
        (attempt) =>
          `<option value="${attempt.getId()}">${attempt.getId()} · ${attempt.getStudentId()} (${attempt.getGradingStatus()})</option>`
      )
      .join("");

    root.innerHTML = `
      <section class="card">
        <p class="eyebrow">STUDENT · RESULT</p>
        <h2>View your result</h2>
        <p class="hint">Grades are released only after the quiz deadline (R4).</p>
        <div class="row">
          <label>Student ID<input id="result-student" value="student-001" /></label>
          <label>Attempt<select id="result-attempt">${attemptOptions}</select></label>
        </div>
        <button type="button" id="result-show">Show result</button>
        <div id="result-output"></div>
      </section>
    `;
    root.querySelector<HTMLButtonElement>("#result-show")!.addEventListener("click", () => {
      const studentId = root.querySelector<HTMLInputElement>("#result-student")!.value.trim();
      const attemptId = root.querySelector<HTMLSelectElement>("#result-attempt")!.value;
      const outcome = this.services.grading.getResultForStudent(studentId, attemptId, new Date());
      const output = root.querySelector<HTMLElement>("#result-output")!;
      output.innerHTML = outcome.ok
        ? `<div class="result"><strong>Status: ${outcome.result.gradingStatus}</strong><p>Total score: ${outcome.result.totalScore} points</p><p>${outcome.result.message}</p></div>`
        : `<p class="message">${outcome.reason}</p>`;
    });
  }
}
