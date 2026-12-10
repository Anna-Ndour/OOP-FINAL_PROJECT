import type { Identifiable } from "./Identifiable";
import type { Question } from "./Question";
import { ObjectiveQuestion } from "./ObjectiveQuestion";
import { WrittenQuestion } from "./WrittenQuestion";

export class Quiz implements Identifiable {
  private readonly id: string;
  private readonly teacherId: string;
  private readonly title: string;
  private readonly questions: Question[];

  public constructor(
    id: string,
    teacherId: string,
    title: string,
    questions: Question[]
  ) {
    if (!id.trim() || !teacherId.trim() || !title.trim()) {
      throw new Error("Quiz ID, teacher ID, and title are required.");
    }
    if (questions.length === 0) {
      throw new Error("A quiz must contain at least one question.");
    }
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.questions = questions;
  }

  public getId(): string {
    return this.id;
  }

  public getTeacherId(): string {
    return this.teacherId;
  }

  public getTitle(): string {
    return this.title;
  }

  public getQuestion(questionId: string): Question | undefined {
    return this.questions.find((q) => q.getId() === questionId);
  }

  public getQuestions(): Question[] {
    return [...this.questions];
  }

  public getTotalPoints(): number {
    return this.questions.reduce((sum, q) => sum + q.getPoints(), 0);
  }

  public static createDemoQuiz(): Quiz {
    return new Quiz("quiz-001", "teacher-001", "Demo: Web Development", [
      new ObjectiveQuestion("q-1", "Which language runs in the browser?", 5, "JavaScript"),
      new WrittenQuestion("q-2", "Explain the purpose of an API.", 10)
    ]);
  }
}
