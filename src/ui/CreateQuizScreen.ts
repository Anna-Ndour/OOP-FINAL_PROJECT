import { QuestionInput, QuizService } from "../services/QuizService";

export class CreateQuizScreen {
  private readonly quizService: QuizService;
  private readonly teacherId: string;

  constructor(quizService: QuizService, teacherId: string) {
    this.quizService = quizService;
    this.teacherId = teacherId;
  }

  render(container: HTMLElement): void {
    const questionDrafts: QuestionInput[] = [];

    container.innerHTML = `
      <section class="create-quiz-screen">
        <h2>Create Quiz</h2>
        <div class="field">
          <label>Title: <input id="quiz-title" type="text" /></label>
        </div>
        <div class="field">
          <label>Time Limit (minutes, 0 = no limit): <input id="quiz-time" type="number" value="0" min="0" /></label>
        </div>
        <div class="field">
          <label>Passing Score: <input id="quiz-passing" type="number" value="0" min="0" /></label>
        </div>
        <div class="field">
          <label>Deadline (optional): <input id="quiz-deadline" type="datetime-local" /></label>
        </div>

        <fieldset>
          <legend>Add Question</legend>
          <select id="q-type">
            <option value="mcq">MCQ</option>
            <option value="true_false">True / False</option>
            <option value="short_answer">Short Answer</option>
            <option value="written">Written</option>
          </select>
          <input id="q-prompt" type="text" placeholder="Question prompt" />
          <input id="q-points" type="number" value="1" min="1" placeholder="Points" />
          <div id="q-extra">
            <input id="q-choices" type="text" placeholder="Choices (comma-separated)" />
            <input id="q-correct-index" type="number" value="0" min="0" placeholder="Correct choice index" />
          </div>
          <button id="add-question-btn" type="button">Add Question</button>
        </fieldset>

        <ul id="question-list"></ul>
        <button id="create-quiz-btn" type="button">Create Quiz</button>
        <button id="publish-quiz-btn" type="button" disabled>Publish Quiz</button>
        <p id="create-quiz-message"></p>
      </section>
    `;

    const typeSelect = container.querySelector("#q-type") as HTMLSelectElement;
    const extraDiv = container.querySelector("#q-extra") as HTMLDivElement;
    const addBtn = container.querySelector("#add-question-btn") as HTMLButtonElement;
    const createBtn = container.querySelector("#create-quiz-btn") as HTMLButtonElement;
    const publishBtn = container.querySelector("#publish-quiz-btn") as HTMLButtonElement;
    const questionList = container.querySelector("#question-list") as HTMLUListElement;
    const messageEl = container.querySelector("#create-quiz-message") as HTMLParagraphElement;
    let lastCreatedQuizId: string | null = null;

    typeSelect.addEventListener("change", () => {
      const t = typeSelect.value;
      if (t === "mcq") {
        extraDiv.innerHTML = `
          <input id="q-choices" type="text" placeholder="Choices (comma-separated)" />
          <input id="q-correct-index" type="number" value="0" min="0" placeholder="Correct choice index" />
        `;
      } else if (t === "true_false") {
        extraDiv.innerHTML = `
          <select id="q-tf-answer">
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        `;
      } else if (t === "short_answer") {
        extraDiv.innerHTML = `
          <input id="q-expected" type="text" placeholder="Expected correct answer" />
        `;
      } else {
        extraDiv.innerHTML = `<span>Manual teacher grading</span>`;
      }
    });

    addBtn.addEventListener("click", () => {
      const prompt = (container.querySelector("#q-prompt") as HTMLInputElement).value;
      const points = Number((container.querySelector("#q-points") as HTMLInputElement).value);
      const t = typeSelect.value;

      if (t === "mcq") {
        const rawChoices = (container.querySelector("#q-choices") as HTMLInputElement).value;
        const choices = rawChoices
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c.length > 0);
        const correctChoiceIndex = Number(
          (container.querySelector("#q-correct-index") as HTMLInputElement).value
        );
        questionDrafts.push({ type: "mcq", prompt, points, choices, correctChoiceIndex });
      } else if (t === "true_false") {
        const val = (container.querySelector("#q-tf-answer") as HTMLSelectElement).value;
        questionDrafts.push({
          type: "true_false",
          prompt,
          points,
          correctAnswer: val === "true",
        });
      } else if (t === "short_answer") {
        const expectedAnswer = (container.querySelector("#q-expected") as HTMLInputElement).value;
        questionDrafts.push({ type: "short_answer", prompt, points, expectedAnswer });
      } else {
        questionDrafts.push({ type: "written", prompt, points });
      }

      const li = document.createElement("li");
      li.textContent = `[${t}] ${prompt} (${points} pts)`;
      questionList.appendChild(li);
    });

    createBtn.addEventListener("click", () => {
      const title = (container.querySelector("#quiz-title") as HTMLInputElement).value;
      const timeLimit = Number((container.querySelector("#quiz-time") as HTMLInputElement).value);
      const passingScore = Number(
        (container.querySelector("#quiz-passing") as HTMLInputElement).value
      );
      const rawDeadline = (container.querySelector("#quiz-deadline") as HTMLInputElement).value;
      const deadline = rawDeadline.length > 0 ? new Date(rawDeadline) : null;

      const result = this.quizService.createQuiz(
        this.teacherId,
        title,
        timeLimit,
        passingScore,
        questionDrafts,
        deadline
      );

      if (!result.ok) {
        messageEl.textContent = result.reason;
        return;
      }

      lastCreatedQuizId = result.quiz.getId();
      publishBtn.disabled = false;
      messageEl.textContent = `Quiz created successfully: "${result.quiz.getTitle()}" (${result.quiz.getTotalPoints()} pts)`;
    });

    publishBtn.addEventListener("click", () => {
      if (lastCreatedQuizId === null) {
        return;
      }
      const result = this.quizService.publishQuiz(lastCreatedQuizId);
      if (!result.ok) {
        messageEl.textContent = result.reason;
        return;
      }
      messageEl.textContent = `Quiz "${result.quiz.getTitle()}" published successfully`;
    });
  }
}
