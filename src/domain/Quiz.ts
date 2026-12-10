import { Question } from "./Question";

export class Quiz {
  private readonly id: string;
  private readonly teacherId: string;
  private title: string;
  private timeLimit: number;
  private passingScore: number;
  private readonly questions: Question[];
  private published: boolean;

  constructor(
    id: string,
    teacherId: string,
    title: string,
    timeLimit: number,
    passingScore: number
  ) {
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.timeLimit = timeLimit;
    this.passingScore = passingScore;
    this.questions = [];
    this.published = false;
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

  // ADDED: a quiz becomes available to students when it is published.
  publish(): void {
    this.published = true;
  }

  // ADDED: used by Member 2 to list the quizzes a student can take.
  isPublished(): boolean {
    return this.published;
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
