import type { AppServices } from "./AppServices";
import { CreateQuizScreen } from "./CreateQuizScreen";
import { ManageQuizScreen } from "./ManageQuizScreen";
import { StudentScreen } from "./StudentScreen";
import { GradingScreen } from "./GradingScreen";
import { ResultScreen } from "./ResultScreen";

export class AppShell {
  private readonly services: AppServices;

  public constructor(services: AppServices) {
    this.services = services;
  }

  public render(root: HTMLElement): void {
    root.innerHTML = `
      <header class="topbar">
        <div><p class="eyebrow">QUIZ &amp; EXAM ENGINE</p><h1>Learning, assessed properly.</h1></div>
        <nav class="nav">
          <button type="button" data-screen="create">Create quiz</button>
          <button type="button" data-screen="manage">Manage quizzes</button>
          <button type="button" data-screen="take">Take quiz</button>
          <button type="button" data-screen="grade">Grade attempts</button>
          <button type="button" data-screen="result">View result</button>
        </nav>
      </header>
      <main id="screen" class="screen"></main>
    `;
    const screen = root.querySelector<HTMLElement>("#screen");
    if (!screen) throw new Error("Screen container not found.");
    const show = (name: string): void => {
      root.querySelectorAll<HTMLButtonElement>("[data-screen]").forEach((button) => {
        button.classList.toggle("active", button.dataset.screen === name);
      });
      if (name === "manage") new ManageQuizScreen(this.services).render(screen);
      else if (name === "take") new StudentScreen(this.services).render(screen);
      else if (name === "grade") new GradingScreen(this.services).render(screen);
      else if (name === "result") new ResultScreen(this.services).render(screen);
      else new CreateQuizScreen(this.services).render(screen);
    };
    root.querySelectorAll<HTMLButtonElement>("[data-screen]").forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.screen ?? "create"));
    });
    show("create");
  }
}
