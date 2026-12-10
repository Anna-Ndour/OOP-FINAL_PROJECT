import type { Identifiable } from "./Identifiable";
import type { Question } from "./Question";

export class Quiz implements Identifiable {
  private readonly id: string;
  private readonly teacherId: string;
  private title: string;
  private timeLimit: number;
  private passingScore: number;
  private readonly questions: Question[];
  private published: boolean;

  public constructor(id: string, teacherId: string, title: string, timeLimit: number, passingScore: number) {
    if (!id.trim() || !teacherId.trim() || !title.trim()) {
      throw new Error("Quiz ID, teacher ID, and title are required.");
    }
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.timeLimit = timeLimit;
    this.passingScore = passingScore;
    this.questions = [];
    this.published = false;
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

  public getTimeLimit(): number {
    return this.timeLimit;
  }

  public getPassingScore(): number {
    return this.passingScore;
  }

  public setTimer(timeLimit: number): void {
    if (timeLimit >= 0) this.timeLimit = timeLimit;
  }

  public addQuestion(question: Question): void {
    this.questions.push(question);
  }

  public updateDetails(title: string, timeLimit: number, passingScore: number): string | null {
    if (title.trim().length === 0) return "Quiz title cannot be empty";
    if (!Number.isFinite(timeLimit) || timeLimit < 0) return "Time limit cannot be negative";
    if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > this.getTotalPoints()) {
      return "Passing score must be between 0 and total points";
    }
    this.title = title.trim();
    this.timeLimit = timeLimit;
    this.passingScore = passingScore;
    return null;
  }

  public removeQuestion(questionId: string): string | null {
    const index = this.questions.findIndex((question) => question.getId() === questionId);
    if (index === -1) return "Question not found";
    if (this.questions.length <= 1) return "A quiz must have at least 1 question";
    const remainingPoints = this.getTotalPoints() - this.questions[index].getPoints();
    if (this.passingScore > remainingPoints) {
      return "Cannot remove question: passing score exceeds remaining total points";
    }
    this.questions.splice(index, 1);
    return null;
  }

  public getQuestions(): Question[] {
    return [...this.questions];
  }

  public getQuestion(questionId: string): Question | undefined {
    return this.questions.find((question) => question.getId() === questionId);
  }

  public getTotalPoints(): number {
    return this.questions.reduce((sum, question) => sum + question.getPoints(), 0);
  }

  public publish(): void {
    this.published = true;
  }

  public unpublish(): void {
    this.published = false;
  }

  public isPublished(): boolean {
    return this.published;
  }

  public getDeadline(startDate: Date): Date {
    const minutes = this.timeLimit;
    return minutes > 0
      ? new Date(startDate.getTime() + minutes * 60 * 1000)
      : new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000);
  }

  public validateReady(): string | null {
    if (this.title.trim().length === 0) return "Quiz title cannot be empty";
    if (this.questions.length < 1) return "A quiz must have at least 1 question";
    if (this.passingScore < 0 || this.passingScore > this.getTotalPoints()) {
      return "Passing score must be between 0 and total points";
    }
    return null;
  }
}
