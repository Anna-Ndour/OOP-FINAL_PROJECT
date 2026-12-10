import { Question } from "./Question";

export class Quiz {
  private readonly id: string;
  private readonly teacherId: string;
  private title: string;
  private timeLimit: number;
  private passingScore: number;
  private deadline: Date | null;
  private published: boolean;
  private readonly questions: Question[];

  constructor(
    id: string,
    teacherId: string,
    title: string,
    timeLimit: number,
    passingScore: number,
    deadline: Date | null = null
  ) {
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.timeLimit = timeLimit;
    this.passingScore = passingScore;
    this.deadline = deadline;
    this.published = false;
    this.questions = [];
  }

  getId(): string {
    return this.id;
  }

  getTeacherId(): string {
    return this.teacherId;
  }

  getTitle(): string {
    return this.title;
  }

  getTimeLimit(): number {
    return this.timeLimit;
  }

  getPassingScore(): number {
    return this.passingScore;
  }

  getDeadline(): Date | null {
    return this.deadline;
  }

  isPublished(): boolean {
    return this.published;
  }

  setDeadline(deadline: Date | null): void {
    this.deadline = deadline;
  }

  publish(now: Date = new Date()): string | null {
    const readyError = this.validateReady();
    if (readyError !== null) {
      return readyError;
    }
    if (this.published) {
      return "Quiz is already published";
    }
    if (this.deadline !== null && this.deadline.getTime() <= now.getTime()) {
      return "Deadline must be in the future";
    }
    this.published = true;
    return null;
  }

  isOpen(now: Date = new Date()): boolean {
    if (!this.published) {
      return false;
    }
    if (this.deadline !== null && now.getTime() >= this.deadline.getTime()) {
      return false;
    }
    return true;
  }

  getQuestions(): Question[] {
    return [...this.questions];
  }

  setTimer(timeLimit: number): void {
    if (timeLimit >= 0) {
      this.timeLimit = timeLimit;
    }
  }

  addQuestion(question: Question): void {
    this.questions.push(question);
  }

  getTotalPoints(): number {
    return this.questions.reduce((sum, q) => sum + q.getPoints(), 0);
  }

  validateReady(): string | null {
    if (this.title.trim().length === 0) {
      return "Quiz title cannot be empty";
    }
    if (this.questions.length < 1) {
      return "A quiz must have at least 1 question";
    }
    if (this.passingScore < 0 || this.passingScore > this.getTotalPoints()) {
      return "Passing score must be between 0 and total points";
    }
    return null;
  }
}
