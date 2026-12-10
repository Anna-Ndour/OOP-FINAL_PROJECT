import type { AppServices } from "./AppServices";
import type { Quiz } from "../domain/Quiz";
import type { QuestionInput } from "../services/QuizService";

export class ManageQuizScreen {
  private readonly services: AppServices;

  public constructor(services: AppServices) {
    this.services = services;
  }

  public render(root: HTMLElement): void {
    const quizzes = this.services.quizService.getAllQuizzes();
    if (quizzes.length === 0) {
      root.innerHTML = `
        <section class="card">
          <p class="eyebrow">TEACHER · QUIZ MANAGEMENT</p>
          <h2>Manage quizzes</h2>
          <p class="hint">No quizzes created yet. Create one first.</p>
        </section>
      `;
      return;
    }

    let selectedQuizId = quizzes[0].getId();

    const renderSelected = (message = ""): void => {
      const currentQuizzes = this.services.quizService.getAllQuizzes();
      const quiz = currentQuizzes.find((item) => item.getId() === selectedQuizId) ?? currentQuizzes[0];
      selectedQuizId = quiz.getId();

      const optionsHtml = currentQuizzes
        .map(
          (item) =>
            `<option value="${item.getId()}" ${item.getId() === selectedQuizId ? "selected" : ""}>${item.getTitle()} (${item.getTotalPoints()} pts)</option>`
        )
        .join("");

      const questionsHtml = quiz
        .getQuestions()
        .map(
          (question) => `
          <div class="response-row">
            <div><strong>${question.getPrompt()}</strong><br /><span class="hint">${question.getPoints()} pts</span></div>
            <div class="actions"><button type="button" class="secondary remove-q-btn" data-qid="${question.getId()}">Remove</button></div>
          </div>`
        )
        .join("");

      root.innerHTML = `
        <section class="card">
          <p class="eyebrow">TEACHER · QUIZ MANAGEMENT</p>
          <h2>Manage quizzes</h2>
          <label>Select quiz<select id="manage-quiz-select">${optionsHtml}</select></label>

          <div class="question-block">
            <h3>Edit quiz details</h3>
            <label>Title<input id="edit-title" type="text" value="${quiz.getTitle()}" /></label>
            <div class="row">
              <label>Time limit (minutes)<input id="edit-time" type="number" min="0" value="${quiz.getTimeLimit()}" /></label>
              <label>Passing score<input id="edit-passing" type="number" min="0" value="${quiz.getPassingScore()}" /></label>
            </div>
            <div class="actions">
              <button id="save-edit-btn" type="button">Save changes</button>
              <button id="publish-quiz-btn" type="button" class="secondary">${quiz.isPublished() ? "Published" : "Publish quiz"}</button>
            </div>
          </div>

          <div class="question-block">
            <h3>Questions (${quiz.getQuestions().length} · ${quiz.getTotalPoints()} pts total)</h3>
            <div>${questionsHtml}</div>
          </div>

          <div class="question-block">
            <h3>Add question to quiz</h3>
            <div class="row">
              <label>Type<select id="mq-type">
                <option value="mcq">MCQ</option>
                <option value="true_false">True / False</option>
                <option value="short_answer">Short answer</option>
                <option value="written">Written</option>
              </select></label>
              <label>Points<input id="mq-points" type="number" min="1" value="5" /></label>
            </div>
            <label>Prompt<input id="mq-prompt" type="text" placeholder="Question prompt" /></label>
            <div id="mq-extra">
              <label>Choices (comma separated)<input id="mq-choices" type="text" value="Option A, Option B" /></label>
              <label>Correct choice index (0-based)<input id="mq-correct-index" type="number" min="0" value="0" /></label>
            </div>
            <button id="mq-add-btn" type="button">+ Add question</button>
          </div>

          ${message ? `<p id="manage-quiz-message" class="message" aria-live="polite">${message}</p>` : ""}
        </section>
      `;

      this.bindEvents(root, quiz, renderSelected, (id) => {
        selectedQuizId = id;
      });
    };

    renderSelected();
  }

  private bindEvents(
    root: HTMLElement,
    quiz: Quiz,
    rerender: (message?: string) => void,
    onSelectQuiz: (id: string) => void
  ): void {
    const select = root.querySelector<HTMLSelectElement>("#manage-quiz-select")!;
    select.addEventListener("change", () => {
      onSelectQuiz(select.value);
      rerender();
    });

    root.querySelector<HTMLButtonElement>("#save-edit-btn")!.addEventListener("click", () => {
      const title = root.querySelector<HTMLInputElement>("#edit-title")!.value;
      const timeLimit = Number(root.querySelector<HTMLInputElement>("#edit-time")!.value);
      const passingScore = Number(root.querySelector<HTMLInputElement>("#edit-passing")!.value);
      const result = this.services.quizService.editQuiz(quiz.getId(), title, timeLimit, passingScore);
      rerender(result.ok ? "Quiz updated successfully." : result.reason);
    });

    root.querySelector<HTMLButtonElement>("#publish-quiz-btn")!.addEventListener("click", () => {
      const result = this.services.quizService.publishQuiz(quiz.getId());
      rerender(result.ok ? "Quiz is published." : result.reason);
    });

    root.querySelectorAll<HTMLButtonElement>(".remove-q-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const questionId = button.dataset.qid ?? "";
        const result = this.services.quizService.removeQuestionFromQuiz(quiz.getId(), questionId);
        rerender(result.ok ? "Question removed." : result.reason);
      });
    });

    const typeSelect = root.querySelector<HTMLSelectElement>("#mq-type")!;
    const extraDiv = root.querySelector<HTMLElement>("#mq-extra")!;
    typeSelect.addEventListener("change", () => {
      const kind = typeSelect.value;
      if (kind === "mcq") {
        extraDiv.innerHTML = `
          <label>Choices (comma separated)<input id="mq-choices" type="text" value="Option A, Option B" /></label>
          <label>Correct choice index (0-based)<input id="mq-correct-index" type="number" min="0" value="0" /></label>
        `;
      } else if (kind === "true_false") {
        extraDiv.innerHTML = `
          <label>Correct answer<select id="mq-tf-answer"><option value="true">True</option><option value="false">False</option></select></label>
        `;
      } else if (kind === "short_answer") {
        extraDiv.innerHTML = `<label>Expected answer<input id="mq-expected" type="text" placeholder="Model answer" /></label>`;
      } else {
        extraDiv.innerHTML = `<p class="hint">Manual teacher grading.</p>`;
      }
    });

    root.querySelector<HTMLButtonElement>("#mq-add-btn")!.addEventListener("click", () => {
      const prompt = root.querySelector<HTMLInputElement>("#mq-prompt")!.value;
      const points = Number(root.querySelector<HTMLInputElement>("#mq-points")!.value);
      try {
        const input = this.buildQuestionInput(root, typeSelect.value, prompt, points);
        const result = this.services.quizService.addQuestionToQuiz(quiz.getId(), input);
        rerender(result.ok ? "Question added to quiz." : result.reason);
      } catch (error) {
        rerender(error instanceof Error ? error.message : String(error));
      }
    });
  }

  private buildQuestionInput(root: HTMLElement, kind: string, prompt: string, points: number): QuestionInput {
    if (kind === "mcq") {
      const rawChoices = root.querySelector<HTMLInputElement>("#mq-choices")!.value;
      const choices = rawChoices.split(",").map((c) => c.trim()).filter((c) => c.length > 0);
      const correctChoiceIndex = Number(root.querySelector<HTMLInputElement>("#mq-correct-index")!.value);
      return { type: "mcq", prompt, points, choices, correctChoiceIndex };
    }
    if (kind === "true_false") {
      const val = root.querySelector<HTMLSelectElement>("#mq-tf-answer")!.value;
      return { type: "true_false", prompt, points, correctAnswer: val === "true" };
    }
    if (kind === "short_answer") {
      const expectedAnswer = root.querySelector<HTMLInputElement>("#mq-expected")!.value;
      return { type: "short_answer", prompt, points, expectedAnswer };
    }
    return { type: "written", prompt, points };
  }
}
