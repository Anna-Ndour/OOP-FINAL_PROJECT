import { Quiz } from "../domain/Quiz";
import { QuestionInput, QuizService } from "../services/QuizService";

export class ManageQuizScreen {
  private readonly quizService: QuizService;

  constructor(quizService: QuizService) {
    this.quizService = quizService;
  }

  render(container: HTMLElement): void {
    const quizzes = this.quizService.getAllQuizzes();
    if (quizzes.length === 0) {
      container.innerHTML = `<section class="manage-quiz-screen"><h2>Manage Quizzes</h2><p>No quizzes created yet.</p></section>`;
      return;
    }

    let selectedQuizId = quizzes[0].getId();

    const renderSelected = (message = ""): void => {
      const currentQuizzes = this.quizService.getAllQuizzes();
      const quiz =
        currentQuizzes.find((q) => q.getId() === selectedQuizId) ??
        currentQuizzes[0];
      selectedQuizId = quiz.getId();

      const optionsHtml = currentQuizzes
        .map(
          (q) =>
            `<option value="${q.getId()}" ${
              q.getId() === selectedQuizId ? "selected" : ""
            }>${q.getTitle()} (${q.getTotalPoints()} pts)</option>`
        )
        .join("");

      const questionsHtml = quiz
        .getQuestions()
        .map(
          (qn) => `
          <li>
            ${qn.getPrompt()} (${qn.getPoints()} pts)
            <button type="button" class="remove-q-btn" data-qid="${qn.getId()}">Remove</button>
          </li>`
        )
        .join("");

      container.innerHTML = `
        <section class="manage-quiz-screen">
          <h2>Manage Quizzes</h2>
          <div class="field">
            <label>Select Quiz: <select id="manage-quiz-select">${optionsHtml}</select></label>
          </div>

          <fieldset>
            <legend>Edit Quiz</legend>
            <input id="edit-title" type="text" value="${quiz.getTitle()}" placeholder="Title" />
            <input id="edit-time" type="number" value="${quiz.getTimeLimit()}" min="0" placeholder="Time limit" />
            <input id="edit-passing" type="number" value="${quiz.getPassingScore()}" min="0" placeholder="Passing score" />
            <button id="save-edit-btn" type="button">Save Changes</button>
          </fieldset>

          <fieldset>
            <legend>Questions (${quiz.getQuestions().length})</legend>
            <ul id="manage-question-list">${questionsHtml}</ul>
          </fieldset>

          <fieldset>
            <legend>Add Question to Quiz</legend>
            <select id="mq-type">
              <option value="mcq">MCQ</option>
              <option value="true_false">True / False</option>
              <option value="short_answer">Short Answer</option>
              <option value="written">Written</option>
            </select>
            <input id="mq-prompt" type="text" placeholder="Question prompt" />
            <input id="mq-points" type="number" value="1" min="1" placeholder="Points" />
            <div id="mq-extra">
              <input id="mq-choices" type="text" placeholder="Choices (comma-separated)" />
              <input id="mq-correct-index" type="number" value="0" min="0" placeholder="Correct choice index" />
            </div>
            <button id="mq-add-btn" type="button">Add Question</button>
          </fieldset>

          <p id="manage-quiz-message">${message}</p>
        </section>
      `;

      this.bindEvents(container, quiz, renderSelected, (id) => {
        selectedQuizId = id;
      });
    };

    renderSelected();
  }

  private bindEvents(
    container: HTMLElement,
    quiz: Quiz,
    rerender: (message?: string) => void,
    onSelectQuiz: (id: string) => void
  ): void {
    const selectEl = container.querySelector("#manage-quiz-select") as HTMLSelectElement;
    selectEl.addEventListener("change", () => {
      onSelectQuiz(selectEl.value);
      rerender();
    });

    const saveBtn = container.querySelector("#save-edit-btn") as HTMLButtonElement;
    saveBtn.addEventListener("click", () => {
      const title = (container.querySelector("#edit-title") as HTMLInputElement).value;
      const timeLimit = Number((container.querySelector("#edit-time") as HTMLInputElement).value);
      const passingScore = Number(
        (container.querySelector("#edit-passing") as HTMLInputElement).value
      );
      const result = this.quizService.editQuiz(
        quiz.getId(),
        title,
        timeLimit,
        passingScore
      );
      rerender(result.ok ? "Quiz updated successfully" : result.reason);
    });

    const removeButtons = container.querySelectorAll(".remove-q-btn");
    removeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const questionId = (btn as HTMLElement).dataset.qid ?? "";
        const result = this.quizService.removeQuestionFromQuiz(
          quiz.getId(),
          questionId
        );
        rerender(result.ok ? "Question removed" : result.reason);
      });
    });

    const typeSelect = container.querySelector("#mq-type") as HTMLSelectElement;
    const extraDiv = container.querySelector("#mq-extra") as HTMLDivElement;
    typeSelect.addEventListener("change", () => {
      const t = typeSelect.value;
      if (t === "mcq") {
        extraDiv.innerHTML = `
          <input id="mq-choices" type="text" placeholder="Choices (comma-separated)" />
          <input id="mq-correct-index" type="number" value="0" min="0" placeholder="Correct choice index" />
        `;
      } else if (t === "true_false") {
        extraDiv.innerHTML = `
          <select id="mq-tf-answer">
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        `;
      } else if (t === "short_answer") {
        extraDiv.innerHTML = `<input id="mq-expected" type="text" placeholder="Expected correct answer" />`;
      } else {
        extraDiv.innerHTML = `<span>Manual teacher grading</span>`;
      }
    });

    const addBtn = container.querySelector("#mq-add-btn") as HTMLButtonElement;
    addBtn.addEventListener("click", () => {
      const prompt = (container.querySelector("#mq-prompt") as HTMLInputElement).value;
      const points = Number((container.querySelector("#mq-points") as HTMLInputElement).value);
      const input = this.buildQuestionInput(container, typeSelect.value, prompt, points);
      const result = this.quizService.addQuestionToQuiz(quiz.getId(), input);
      rerender(result.ok ? "Question added to quiz" : result.reason);
    });
  }

  private buildQuestionInput(
    container: HTMLElement,
    type: string,
    prompt: string,
    points: number
  ): QuestionInput {
    if (type === "mcq") {
      const rawChoices = (container.querySelector("#mq-choices") as HTMLInputElement).value;
      const choices = rawChoices
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
      const correctChoiceIndex = Number(
        (container.querySelector("#mq-correct-index") as HTMLInputElement).value
      );
      return { type: "mcq", prompt, points, choices, correctChoiceIndex };
    }
    if (type === "true_false") {
      const val = (container.querySelector("#mq-tf-answer") as HTMLSelectElement).value;
      return { type: "true_false", prompt, points, correctAnswer: val === "true" };
    }
    if (type === "short_answer") {
      const expectedAnswer = (container.querySelector("#mq-expected") as HTMLInputElement).value;
      return { type: "short_answer", prompt, points, expectedAnswer };
    }
    return { type: "written", prompt, points };
  }
}
