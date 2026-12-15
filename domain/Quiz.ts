import type { Question } from "./Question";

export class Quiz {
  private id: string;
  private teacherId: string;
  private title: string;
  // Added (optional, appended after the original parameters): the product brief
  // requires a description and instructions on every quiz. Existing calls keep working.
  private description: string;
  private instructions: string;
  private passingScore: number;
  private timeLimitMinutes: number | undefined;
  private deadline: Date;
  private published: boolean;
  private questions: Question[];
  constructor(id: string, teacherId: string, title: string, passingScore: number, deadline: Date, timeLimitMinutes?: number, description = '', instructions = '') {
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.description = description;
    this.instructions = instructions;
    this.passingScore = passingScore;
    this.deadline = deadline;
    this.timeLimitMinutes = timeLimitMinutes;
    this.published = false;
    this.questions = [];
  }
  getId(): string { return this.id; }
  getTitle(): string { return this.title; }
  getDescription(): string { return this.description; }
  getInstructions(): string { return this.instructions; }
  getPassingScore(): number { return this.passingScore; }
  getDeadline(): Date { return this.deadline; }
  isPublished(): boolean { return this.published; }
  getQuestions(): Question[] { return [...this.questions]; }
  getTeacherId(): string { return this.teacherId; }
  getTimeLimitMinutes(): number | undefined { return this.timeLimitMinutes; }
  getTotalPoints(): number {
    return this.questions.reduce((sum, q) => sum + q.getPoints(), 0);
  }
  update(title: string, passingScore: number, deadline: Date, description?: string, instructions?: string): boolean {
    if (this.published || title.trim() === "" || passingScore < 0) return false;
    this.title = title;
    if (description !== undefined) this.description = description;
    if (instructions !== undefined) this.instructions = instructions;
    this.passingScore = passingScore;
    this.deadline = deadline;
    return true;
  }
  addQuestion(question: Question): boolean {
    const duplicate = this.questions.some((q) => q.getId() === question.getId());
    if (this.published || duplicate || !question.validate()) return false;
    this.questions.push(question);
    return true;
  }
  removeQuestion(questionId: string): boolean {
    if (this.published) return false;
    const before = this.questions.length;
    this.questions = this.questions.filter((q) => q.getId() !== questionId);
    return this.questions.length < before;
  }
  publish(): boolean {
    if (this.title.trim() === "" || this.questions.length === 0) return false;
    if (this.passingScore < 0 || this.passingScore > this.getTotalPoints()) return false;
    this.published = true;
    return true;
  }
  //R1: The submission of quizzes before the deadline is mandatory
  isAvailable(now: Date): boolean {
    return this.published && now < this.deadline;
  }
  //R4: Correct answers are visible only after the deadline
  revealCorrectAnswers(now: Date): string[] | undefined {
    if (now < this.deadline) return undefined; //R4: refused before deadline
    const answers: string[] = [];
    for (const question of this.questions) {
      const correct = question.getCorrectAnswer();
      if (correct !== undefined) answers.push(correct);
    }
    return answers;
  }
}
