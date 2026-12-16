import { answerOption } from "../domain/answerOption";
import { MCQQuestion } from "../domain/MCQQuestion";
import { Question } from "../domain/Question";
import { writtenQuestion } from "../domain/writtenQuestion";
import { QuizService } from "../services/QuizService";

export class CreateQuizScreen {
  private readonly quizService: QuizService;
  private readonly teacherId: string;
  private nextQuestionId = 1;

  constructor(quizService: QuizService, teacherId: string) {
    this.quizService = quizService;
    this.teacherId = teacherId;
  }

  render(container: HTMLElement): void {
    const questionDrafts: Question[] = [];

    container.innerHTML = `
      <section class="create-quiz-screen">
        <h2>Create Quiz</h2>
        <div class="field">
          <label>Quiz ID: <input id="quiz-id" type="text" placeholder="e.g. QUIZ-1" /></label>
        </div>
        <div class="field">
          <label>Title: <input id="quiz-title" type="text" /></label>
        </div>
        <div class="field">
          <label>Description: <input id="quiz-description" type="text" /></label>
        </div>
        <div class="field">
          <label>Instructions: <input id="quiz-instructions" type="text" /></label>
        </div>
        <div class="field">
          <label>Passing Score: <input id="quiz-passing" type="number" value="0" min="0" /></label>
        </div>
        <div class="field">
          <label>Deadline: <input id="quiz-deadline" type="datetime-local" /></label>
        </div>
        <div class="field">
          <label>Time Limit (minutes, optional): <input id="quiz-time" type="number" min="1" /></label>
        </div>

        <fieldset>
          <legend>Add Question</legend>
          <select id="q-type">
            <option value="mcq">MCQ</option>
            <option value="written">Written</option>
          </select>
          <input id="q-prompt" type="text" placeholder="Question prompt" />
          <input id="q-points" type="number" value="1" min="1" placeholder="Points" />
          <div id="q-extra">
            <input id="q-choices" type="text" placeholder="Options (comma-separated)" />
            <input id="q-correct-index" type="number" value="0" min="0" placeholder="Correct option index" />
          </div>
          <button id="add-question-btn" type="button">Add Question</button>
        </fieldset>

        <ul id="question-list"></ul>
        <button id="create-quiz-btn" type="button">Create &amp; Publish Quiz</button>
        <p id="create-quiz-message"></p>
      </section>
    `;

    const typeSelect = container.querySelector("#q-type") as HTMLSelectElement;
    const extraDiv = container.querySelector("#q-extra") as HTMLDivElement;
    const addBtn = container.querySelector("#add-question-btn") as HTMLButtonElement;
    const createBtn = container.querySelector("#create-quiz-btn") as HTMLButtonElement;
    const questionList = container.querySelector("#question-list") as HTMLUListElement;
    const messageEl = container.querySelector("#create-quiz-message") as HTMLParagraphElement;

    typeSelect.addEventListener("change", () => {
      if (typeSelect.value === "mcq") {
        extraDiv.innerHTML = `
          <input id="q-choices" type="text" placeholder="Options (comma-separated)" />
          <input id="q-correct-index" type="number" value="0" min="0" placeholder="Correct option index" />
        `;
      } else {
        extraDiv.innerHTML = `
          <input id="q-rubric" type="text" placeholder="Grading rubric" />
        `;
      }
    });

    addBtn.addEventListener("click", () => {
      const prompt = (container.querySelector("#q-prompt") as HTMLInputElement).value;
      const points = Number((container.querySelector("#q-points") as HTMLInputElement).value);
      const qId = `Q-${this.nextQuestionId++}`;

      let question: Question;
      if (typeSelect.value === "mcq") {
        const rawChoices = (container.querySelector("#q-choices") as HTMLInputElement).value;
        const correctIdx = Number(
          (container.querySelector("#q-correct-index") as HTMLInputElement).value
        );
        const options = rawChoices
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c.length > 0)
          .map((label, idx) => new answerOption(`${qId}-O${idx + 1}`, label, idx === correctIdx));
        question = new MCQQuestion(qId, prompt, points, options);
      } else {
        const rubric = (container.querySelector("#q-rubric") as HTMLInputElement).value;
        question = new writtenQuestion(qId, prompt, points, rubric);
      }

      questionDrafts.push(question);
      const li = document.createElement("li");
      li.textContent = `[${question.getFormat()}] ${prompt} (${points} pts)`;
      questionList.appendChild(li);
    });

    createBtn.addEventListener("click", () => {
      const id = (container.querySelector("#quiz-id") as HTMLInputElement).value.trim();
      const title = (container.querySelector("#quiz-title") as HTMLInputElement).value;
      const description = (container.querySelector("#quiz-description") as HTMLInputElement).value;
      const instructions = (container.querySelector("#quiz-instructions") as HTMLInputElement).value;
      const passingScore = Number(
        (container.querySelector("#quiz-passing") as HTMLInputElement).value
      );
      const rawDeadline = (container.querySelector("#quiz-deadline") as HTMLInputElement).value;
      const deadline = rawDeadline.length > 0 ? new Date(rawDeadline) : new Date(Date.now() + 3600_000);
      const rawTime = (container.querySelector("#quiz-time") as HTMLInputElement).value;
      const timeLimitMinutes = rawTime.length > 0 ? Number(rawTime) : undefined;

      const quiz = this.quizService.createQuiz(
        id,
        this.teacherId,
        title,
        passingScore,
        deadline,
        timeLimitMinutes,
        description,
        instructions
      );

      if (!quiz) {
        messageEl.textContent = "Quiz refused (duplicate ID, empty title, or negative passing score)";
        return;
      }

      for (const q of questionDrafts) {
        const added = this.quizService.addQuestionToQuiz(quiz.getId(), q, this.teacherId);
        if (!added) {
          messageEl.textContent = `Question "${q.getPrompt()}" refused`;
          return;
        }
      }

      const published = this.quizService.publishQuiz(quiz.getId(), this.teacherId);
      if (!published) {
        messageEl.textContent = "Publication refused (at least 1 question and valid passing score required)";
        return;
      }

      messageEl.textContent = `Quiz "${quiz.getTitle()}" created and published (${quiz.getTotalPoints()} pts)`;
    });
  }
}
