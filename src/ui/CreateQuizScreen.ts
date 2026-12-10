import type { AppServices } from "./AppServices";
import type { QuestionInput } from "../services/QuizService";

export class CreateQuizScreen {
  private readonly services: AppServices;

  public constructor(services: AppServices) {
    this.services = services;
  }

  public render(root: HTMLElement): void {
    root.innerHTML = `
      <section class="card">
        <p class="eyebrow">TEACHER · QUIZ MANAGEMENT</p>
        <h2>Create a quiz</h2>
        <p class="hint">Build a quiz from MCQ, True/False, Short Answer and Written questions.</p>
        <form id="quiz-form">
          <label>Title<input id="quiz-title" required placeholder="Web Development Basics" /></label>
          <div class="row">
            <label>Time limit (minutes)<input id="quiz-time" type="number" min="0" value="30" /></label>
            <label>Passing score<input id="quiz-pass" type="number" min="0" value="10" /></label>
          </div>
          <div id="questions"></div>
          <div class="actions">
            <button type="button" id="add-question" class="secondary">+ Add question</button>
            <button type="submit">Create quiz</button>
          </div>
        </form>
        <p id="quiz-message" class="message" aria-live="polite"></p>
      </section>
    `;
    const form = root.querySelector<HTMLFormElement>("#quiz-form")!;
    const questions = root.querySelector<HTMLElement>("#questions")!;
    const message = root.querySelector<HTMLElement>("#quiz-message")!;
    const add = root.querySelector<HTMLButtonElement>("#add-question")!;

    const addBlock = (): void => {
      const block = document.createElement("div");
      block.className = "question-block";
      block.innerHTML = `
        <div class="row">
          <label>Type<select class="q-type">
            <option value="mcq">MCQ</option>
            <option value="true_false">True / False</option>
            <option value="short_answer">Short answer</option>
            <option value="written">Written</option>
          </select></label>
          <label>Points<input class="q-points" type="number" min="1" value="5" /></label>
        </div>
        <label>Prompt<input class="q-prompt" placeholder="Ask something" /></label>
        <div class="q-extra"></div>
      `;
      const typeSelect = block.querySelector<HTMLSelectElement>(".q-type")!;
      const extra = block.querySelector<HTMLElement>(".q-extra")!;
      const renderExtra = (): void => {
        if (typeSelect.value === "mcq") {
          extra.innerHTML = `<label>Choices (comma separated)<input class="q-choices" value="A, B, C" /></label><label>Correct choice index (0-based)<input class="q-correct-index" type="number" min="0" value="0" /></label>`;
        } else if (typeSelect.value === "true_false") {
          extra.innerHTML = `<label>Correct answer<select class="q-correct-bool"><option value="true">True</option><option value="false">False</option></select></label>`;
        } else if (typeSelect.value === "short_answer") {
          extra.innerHTML = `<label>Expected answer<input class="q-expected" placeholder="Model answer" /></label>`;
        } else {
          extra.innerHTML = `<p class="hint">No model answer: the teacher will grade this answer.</p>`;
        }
      };
      typeSelect.addEventListener("change", renderExtra);
      renderExtra();
      questions.appendChild(block);
    };

    add.addEventListener("click", addBlock);
    addBlock();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const inputs: QuestionInput[] = [];
      for (const block of questions.querySelectorAll<HTMLElement>(".question-block")) {
        const type = block.querySelector<HTMLSelectElement>(".q-type")!.value;
        const prompt = block.querySelector<HTMLInputElement>(".q-prompt")!.value;
        const points = Number(block.querySelector<HTMLInputElement>(".q-points")!.value);
        if (type === "mcq") {
          const choices = block.querySelector<HTMLInputElement>(".q-choices")!.value.split(",").map((c) => c.trim()).filter((c) => c.length > 0);
          const index = Number(block.querySelector<HTMLInputElement>(".q-correct-index")!.value);
          inputs.push({ type: "mcq", prompt, points, choices, correctChoiceIndex: index });
        } else if (type === "true_false") {
          const correct = block.querySelector<HTMLSelectElement>(".q-correct-bool")!.value === "true";
          inputs.push({ type: "true_false", prompt, points, correctAnswer: correct });
        } else if (type === "short_answer") {
          inputs.push({ type: "short_answer", prompt, points, expectedAnswer: block.querySelector<HTMLInputElement>(".q-expected")!.value });
        } else {
          inputs.push({ type: "written", prompt, points });
        }
      }
      const title = root.querySelector<HTMLInputElement>("#quiz-title")!.value;
      const timeLimit = Number(root.querySelector<HTMLInputElement>("#quiz-time")!.value);
      const passingScore = Number(root.querySelector<HTMLInputElement>("#quiz-pass")!.value);
      try {
        const result = this.services.quizService.createQuiz("teacher-001", title, timeLimit, passingScore, inputs);
        message.textContent = result.ok
          ? `Quiz ${result.quiz.getId()} created and published with ${result.quiz.getQuestions().length} questions.`
          : result.reason;
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : String(error);
      }
    });
  }
}
