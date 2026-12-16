import { answerOption } from "../domain/answerOption";
import { MCQQuestion } from "../domain/MCQQuestion";
import { Question } from "../domain/Question";
import { Quiz } from "../domain/Quiz";
import { writtenQuestion } from "../domain/writtenQuestion";
import { QuizService } from "../services/QuizService";
import { Repository } from "../storage/Repository";

export class ManageQuizScreen {
  private readonly quizService: QuizService;
  private readonly quizzes: Repository<Quiz>;
  private readonly teacherId: string;
  private nextQuestionId = 100;

  constructor(
    quizService: QuizService,
    quizzes: Repository<Quiz>,
    teacherId: string
  ) {
    this.quizService = quizService;
    this.quizzes = quizzes;
    this.teacherId = teacherId;
  }

  render(container: HTMLElement): void {
    const allQuizzes = this.quizzes.findAll();
    if (allQuizzes.length === 0) {
      container.innerHTML = `<section class="manage-quiz-screen"><h2>Manage Quizzes</h2><p>No quizzes created yet.</p></section>`;
      return;
    }

    let selectedQuizId = allQuizzes[0].getId();

    const renderSelected = (message = ""): void => {
      const currentQuizzes = this.quizzes.findAll();
      const quiz =
        currentQuizzes.find((q) => q.getId() === selectedQuizId) ??
        currentQuizzes[0];
      selectedQuizId = quiz.getId();

      const optionsHtml = currentQuizzes
        .map(
          (q) =>
            `<option value="${q.getId()}" ${
              q.getId() === selectedQuizId ? "selected" : ""
            }>${q.getTitle()} (${q.isPublished() ? "Published" : "Draft"})</option>`
        )
        .join("");

      const questionsHtml = quiz
        .getQuestions()
        .map(
          (qn) => `
          <li>
            [${qn.getFormat()}] ${qn.getPrompt()} (${qn.getPoints()} pts)
            <button type="button" class="remove-q-btn" data-qid="${qn.getId()}">Remove</button>
          </li>`
        )
        .join("");

      const deadlineIso = quiz.getDeadline().toISOString().slice(0, 16);

      container.innerHTML = `
        <section class="manage-quiz-screen">
          <h2>Manage Quizzes</h2>
          <div class="field">
            <label>Select Quiz: <select id="manage-quiz-select">${optionsHtml}</select></label>
          </div>

          <fieldset>
            <legend>Edit Quiz</legend>
            <input id="edit-title" type="text" value="${quiz.getTitle()}" placeholder="Title" />
            <input id="edit-passing" type="number" value="${quiz.getPassingScore()}" min="0" placeholder="Passing score" />
            <input id="edit-deadline" type="datetime-local" value="${deadlineIso}" />
            <button id="save-edit-btn" type="button">Save Changes</button>
            <button id="publish-btn" type="button">Publish Quiz</button>
          </fieldset>

          <fieldset>
            <legend>Questions (${quiz.getQuestions().length})</legend>
            <ul id="manage-question-list">${questionsHtml}</ul>
          </fieldset>

          <fieldset>
            <legend>Add Question to Quiz</legend>
            <select id="mq-type">
              <option value="mcq">MCQ</option>
              <option value="written">Written</option>
            </select>
            <input id="mq-prompt" type="text" placeholder="Question prompt" />
            <input id="mq-points" type="number" value="1" min="1" placeholder="Points" />
            <div id="mq-extra">
              <input id="mq-choices" type="text" placeholder="Options (comma-separated)" />
              <input id="mq-correct-index" type="number" value="0" min="0" placeholder="Correct option index" />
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
      const passingScore = Number(
        (container.querySelector("#edit-passing") as HTMLInputElement).value
      );
      const rawDeadline = (container.querySelector("#edit-deadline") as HTMLInputElement).value;
      const deadline = rawDeadline.length > 0 ? new Date(rawDeadline) : quiz.getDeadline();

      const ok = this.quizService.editQuiz(
        quiz.getId(),
        title,
        passingScore,
        deadline,
        undefined,
        undefined,
        this.teacherId
      );
      rerender(ok ? "Quiz updated" : "Edit refused (published quiz, invalid input, or wrong owner)");
    });

    const publishBtn = container.querySelector("#publish-btn") as HTMLButtonElement;
    publishBtn.addEventListener("click", () => {
      const ok = this.quizService.publishQuiz(quiz.getId(), this.teacherId);
      rerender(ok ? "Quiz published" : "Publication refused");
    });

    container.querySelectorAll(".remove-q-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const questionId = (btn as HTMLElement).dataset.qid ?? "";
        const ok = this.quizService.removeQuestionFromQuiz(
          quiz.getId(),
          questionId,
          this.teacherId
        );
        rerender(ok ? "Question removed" : "Remove refused (published quiz or not found)");
      });
    });

    const typeSelect = container.querySelector("#mq-type") as HTMLSelectElement;
    const extraDiv = container.querySelector("#mq-extra") as HTMLDivElement;
    typeSelect.addEventListener("change", () => {
      if (typeSelect.value === "mcq") {
        extraDiv.innerHTML = `
          <input id="mq-choices" type="text" placeholder="Options (comma-separated)" />
          <input id="mq-correct-index" type="number" value="0" min="0" placeholder="Correct option index" />
        `;
      } else {
        extraDiv.innerHTML = `<input id="mq-rubric" type="text" placeholder="Grading rubric" />`;
      }
    });

    const addBtn = container.querySelector("#mq-add-btn") as HTMLButtonElement;
    addBtn.addEventListener("click", () => {
      const prompt = (container.querySelector("#mq-prompt") as HTMLInputElement).value;
      const points = Number((container.querySelector("#mq-points") as HTMLInputElement).value);
      const qId = `Q-${this.nextQuestionId++}`;

      let question: Question;
      if (typeSelect.value === "mcq") {
        const rawChoices = (container.querySelector("#mq-choices") as HTMLInputElement).value;
        const correctIdx = Number(
          (container.querySelector("#mq-correct-index") as HTMLInputElement).value
        );
        const options = rawChoices
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c.length > 0)
          .map((label, idx) => new answerOption(`${qId}-O${idx + 1}`, label, idx === correctIdx));
        question = new MCQQuestion(qId, prompt, points, options);
      } else {
        const rubric = (container.querySelector("#mq-rubric") as HTMLInputElement).value;
        question = new writtenQuestion(qId, prompt, points, rubric);
      }

      const ok = this.quizService.addQuestionToQuiz(quiz.getId(), question, this.teacherId);
      rerender(ok ? "Question added" : "Question refused");
    });
  }
}
