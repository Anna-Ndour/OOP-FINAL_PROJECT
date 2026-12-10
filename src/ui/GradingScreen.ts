import type { GradingService } from "../services/GradingService";

export class GradingScreen {
  private readonly gradingService: GradingService;

  public constructor(gradingService: GradingService) {
    this.gradingService = gradingService;
  }

  public render(root: HTMLElement): void {
    root.innerHTML = `<main class="page"><section class="panel"><p class="eyebrow">QUIZ PLATFORM · GRADING</p><h1>Grade Quiz Attempt</h1><p class="intro">Teacher grading prototype.</p><div class="student-card"><div><span>Student</span><strong>student-001</strong></div><div><span>Quiz</span><strong>Demo: Web Development</strong></div><div><span>Attempt</span><strong>attempt-001</strong></div></div><form id="grading-form"><label for="written-grade">Written answer grade (0–10)</label><input id="written-grade" type="number" min="0" max="10" step="0.5" value="8" required><button type="submit">Save grade</button></form><div id="result" class="result" aria-live="polite"><strong>Current status: PARTIALLY_GRADED</strong><p>The objective answer was graded automatically. The written answer is waiting for the teacher.</p></div></section></main>`;
    const form = root.querySelector<HTMLFormElement>("#grading-form");
    const input = root.querySelector<HTMLInputElement>("#written-grade");
    const result = root.querySelector<HTMLDivElement>("#result");
    if (!form || !input || !result) throw new Error("Grading UI could not be initialized.");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      try {
        const outcome = this.gradingService.gradeQuizAttempt("teacher-001", "attempt-001", { "q-2": Number(input.value) });
        result.innerHTML = `<strong>Status: ${outcome.gradingStatus}</strong><p>Total score: ${outcome.totalScore} points</p><p>${outcome.message}</p>`;
      } catch (error) {
        result.textContent = error instanceof Error ? error.message : String(error);
      }
    });
  }
}
