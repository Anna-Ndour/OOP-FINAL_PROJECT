# Le code (19 classes et interfaces)

Un fichier par classe, dans `src/`.

## 1. src/domain/User.ts

```ts
export abstract class User {
  protected id: string;
  protected name: string;
  protected email: string;
  constructor(id: string, name: string, email: string) {
    this.id = id;
    this.name = name;
    this.email = email;
  }
  getId(): string { return this.id; }
  getName(): string { return this.name; }
  getEmail(): string { return this.email; }
  abstract getRole(): string;
}
```

## 2. src/domain/Teacher.ts

```ts
import { User } from "./User";

export class Teacher extends User {
  private department: string;
  constructor(id: string, name: string, email: string, department: string) {
    super(id, name, email);
    this.department = department;
  }
  getDepartment(): string { return this.department; }
  getRole(): string { return "Teacher"; }
}
```

## 3. src/domain/Student.ts

```ts
import { User } from "./User";

export class Student extends User {
  private matricule: string;
  constructor(id: string, name: string, email: string, matricule: string) {
    super(id, name, email);
    this.matricule = matricule;
  }
  getMatricule(): string { return this.matricule; }
  getRole(): string { return "Student"; }
}
```

## 4. src/services/authService.ts

```ts
import type { User } from "../domain/User";
import { Student } from "../domain/Student";
import { Teacher } from "../domain/Teacher";

export class authService {
  private users: Map<string, User>;
  constructor() { this.users = new Map<string, User>(); }
  authenticate(email: string): User | undefined { return this.users.get(email); }
  registerStudent(id: string, name: string, email: string, matricule: string): Student {
    if (this.users.has(email)) throw new Error("Cet email est déjà inscrit.");
    const student = new Student(id, name, email, matricule);
    this.users.set(email, student);
    return student;
  }
  registerTeacher(id: string, name: string, email: string, department: string): Teacher {
    if (this.users.has(email)) throw new Error("Cet email est déjà inscrit.");
    const teacher = new Teacher(id, name, email, department);
    this.users.set(email, teacher);
    return teacher;
  }
}
```

## 5. src/storage/Repository.ts

```ts
export interface Repository<T> {
  save(id: string, entity: T): void;
  findById(id: string): T | undefined;
  findAll(): T[];
}
```

## 6. src/storage/MySQLRepository.ts

```ts
import type { Repository } from "./Repository";

// Stockage en mémoire (Map) ; le nom vient du class diagram du groupe.
export class MySQLRepository<T> implements Repository<T> {
  private records: Map<string, T>;
  constructor() { this.records = new Map<string, T>(); }
  save(id: string, entity: T): void { this.records.set(id, entity); }
  findById(id: string): T | undefined { return this.records.get(id); }
  findAll(): T[] { return [...this.records.values()]; }
}
```

## 7. src/domain/Gradable.ts

```ts
export interface Gradable<T> {
  grade(response: T): number | undefined;
}
```

## 8. src/domain/Question.ts

```ts
import type { studentResponse } from "./studentResponse";

export abstract class Question {
  protected id: string;
  protected prompt: string;
  protected points: number;
  protected format: string;
  constructor(id: string, prompt: string, points: number, format: string) {
    this.id = id;
    this.prompt = prompt;
    this.points = points;
    this.format = format;
  }
  getId(): string { return this.id; }
  getPrompt(): string { return this.prompt; }
  getPoints(): number { return this.points; }
  getFormat(): string { return this.format; }
  validate(): boolean { return this.prompt.trim() !== "" && this.points > 0; }
  abstract isAutoGraded(): boolean;
  // Chaque sous-classe corrige à sa façon : pas besoin de instanceof.
  abstract grade(response: studentResponse): number | undefined;
}
```

## 9. src/domain/answerOption.ts

```ts
export class answerOption {
  private id: string;
  private label: string;
  private isCorrect: boolean;
  constructor(id: string, label: string, isCorrect: boolean) {
    this.id = id;
    this.label = label;
    this.isCorrect = isCorrect;
  }
  getId(): string { return this.id; }
  getLabel(): string { return this.label; }
  isCorrectOption(): boolean { return this.isCorrect; }
}
```

## 10. src/domain/MCQQuestion.ts

```ts
import { Question } from "./Question";
import type { Gradable } from "./Gradable";
import type { answerOption } from "./answerOption";
import type { MCQResponse } from "./MCQResponse";

export class MCQQuestion extends Question implements Gradable<MCQResponse> {
  private options: answerOption[];
  constructor(id: string, prompt: string, points: number, options: answerOption[]) {
    super(id, prompt, points, "MCQ");
    this.options = [...options];
  }
  getOptions(): answerOption[] { return [...this.options]; }
  validate(): boolean {
    const correct = this.options.filter((o) => o.isCorrectOption()).length;
    return super.validate() && this.options.length >= 2 && correct === 1;
  }
  isAutoGraded(): boolean { return true; }
  grade(response: MCQResponse): number | undefined {
    const chosen = this.options.find((o) => o.getId() === response.getSelectedOptionId());
    return chosen?.isCorrectOption() ? this.points : 0;
  }
}
```

## 11. src/domain/writtenQuestion.ts

```ts
import { Question } from "./Question";
import type { Gradable } from "./Gradable";
import type { writtenResponse } from "./writtenResponse";

export class writtenQuestion extends Question implements Gradable<writtenResponse> {
  private rubric: string;
  constructor(id: string, prompt: string, points: number, rubric: string) {
    super(id, prompt, points, "Written");
    this.rubric = rubric;
  }
  getRubric(): string { return this.rubric; }
  validate(): boolean { return super.validate() && this.rubric.trim() !== ""; }
  isAutoGraded(): boolean { return false; }
  // Pas de note automatique : le professeur corrige.
  grade(_response: writtenResponse): number | undefined { return undefined; }
}
```

## 12. src/domain/studentResponse.ts

```ts
export abstract class studentResponse {
  protected questionId: string;
  protected awardedPoints: number | undefined;
  constructor(questionId: string) {
    this.questionId = questionId;
    this.awardedPoints = undefined;
  }
  getQuestionId(): string { return this.questionId; }
  getAwardedPoints(): number | undefined { return this.awardedPoints; }
  isGraded(): boolean { return this.awardedPoints !== undefined; }
  setAwardedPoints(points: number, maxPoints: number): boolean {
    if (!Number.isFinite(points) || points < 0 || points > maxPoints) return false;
    this.awardedPoints = points;
    return true;
  }
}
```

## 13. src/domain/MCQResponse.ts

```ts
import { studentResponse } from "./studentResponse";

export class MCQResponse extends studentResponse {
  private selectedOptionId: string;
  constructor(questionId: string, selectedOptionId: string) {
    super(questionId);
    this.selectedOptionId = selectedOptionId;
  }
  getSelectedOptionId(): string { return this.selectedOptionId; }
}
```

## 14. src/domain/writtenResponse.ts

```ts
import { studentResponse } from "./studentResponse";

export class writtenResponse extends studentResponse {
  private answerText: string;
  constructor(questionId: string, answerText: string) {
    super(questionId);
    this.answerText = answerText;
  }
  getAnswerText(): string { return this.answerText; }
}
```

## 15. src/domain/Quiz.ts

```ts
import type { Question } from "./Question";

export class Quiz {
  private id: string;
  private teacherId: string;
  private title: string;
  private passingScore: number;
  private timeLimitMinutes: number | undefined;
  private deadline: Date;
  private published: boolean;
  private questions: Question[];
  constructor(id: string, teacherId: string, title: string, passingScore: number, deadline: Date, timeLimitMinutes?: number) {
    this.id = id;
    this.teacherId = teacherId;
    this.title = title;
    this.passingScore = passingScore;
    this.deadline = deadline;
    this.timeLimitMinutes = timeLimitMinutes;
    this.published = false;
    this.questions = [];
  }
  getId(): string { return this.id; }
  getTitle(): string { return this.title; }
  getPassingScore(): number { return this.passingScore; }
  getDeadline(): Date { return this.deadline; }
  isPublished(): boolean { return this.published; }
  getQuestions(): Question[] { return [...this.questions]; }
  getTeacherId(): string { return this.teacherId; }
  getTimeLimitMinutes(): number | undefined { return this.timeLimitMinutes; }
  getTotalPoints(): number {
    return this.questions.reduce((sum, q) => sum + q.getPoints(), 0);
  }
  update(title: string, passingScore: number, deadline: Date): boolean {
    if (this.published || title.trim() === "" || passingScore < 0) return false;
    this.title = title;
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
  isAvailable(now: Date): boolean {
    return this.published && now < this.deadline;
  }
}
```

## 16. src/domain/quizAttempt.ts

```ts
import type { studentResponse } from "./studentResponse";

export class quizAttempt {
  private id: string;
  private quizId: string;
  private studentId: string;
  private submitted: boolean;
  private submittedAt: Date | undefined;
  private responses: studentResponse[];
  constructor(id: string, quizId: string, studentId: string) {
    this.id = id;
    this.quizId = quizId;
    this.studentId = studentId;
    this.submitted = false;
    this.submittedAt = undefined;
    this.responses = [];
  }
  getId(): string { return this.id; }
  getQuizId(): string { return this.quizId; }
  getStudentId(): string { return this.studentId; }
  isSubmitted(): boolean { return this.submitted; }
  getSubmittedAt(): Date | undefined { return this.submittedAt; }
  getResponses(): studentResponse[] { return [...this.responses]; }
  recordResponse(response: studentResponse): boolean {
    if (this.submitted) return false;
    this.responses = this.responses.filter((r) => r.getQuestionId() !== response.getQuestionId());
    this.responses.push(response);
    return true;
  }
  submit(now: Date, deadline: Date): boolean {
    if (this.submitted || now > deadline) return false;
    this.submitted = true;
    this.submittedAt = now;
    return true;
  }
  computeScore(): number {
    return this.responses.reduce((sum, r) => sum + (r.getAwardedPoints() ?? 0), 0);
  }
}
```

## 17. src/services/QuizService.ts

```ts
import { Quiz } from "../domain/Quiz";
import type { Question } from "../domain/Question";
import type { Repository } from "../storage/Repository";

export class QuizService {
  private quizzes: Repository<Quiz>;
  constructor(quizzes: Repository<Quiz>) { this.quizzes = quizzes; }
  createQuiz(id: string, teacherId: string, title: string, passingScore: number, deadline: Date, timeLimitMinutes?: number): Quiz | undefined {
    if (this.quizzes.findById(id) || title.trim() === "" || passingScore < 0) return undefined;
    const quiz = new Quiz(id, teacherId, title, passingScore, deadline, timeLimitMinutes);
    this.quizzes.save(id, quiz);
    return quiz;
  }
  editQuiz(quizId: string, title: string, passingScore: number, deadline: Date): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.update(title, passingScore, deadline)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }
  addQuestionToQuiz(quizId: string, question: Question): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.addQuestion(question)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }
  removeQuestionFromQuiz(quizId: string, questionId: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.removeQuestion(questionId)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }
  publishQuiz(quizId: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.publish()) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }
}
```

## 18. src/services/StudentQuizService.ts

```ts
import type { Quiz } from "../domain/Quiz";
import { quizAttempt } from "../domain/quizAttempt";
import type { studentResponse } from "../domain/studentResponse";
import type { Repository } from "../storage/Repository";

export class StudentQuizService {
  private quizzes: Repository<Quiz>;
  private attempts: Repository<quizAttempt>;
  constructor(quizzes: Repository<Quiz>, attempts: Repository<quizAttempt>) {
    this.quizzes = quizzes;
    this.attempts = attempts;
  }
  getAvailableQuizzes(now: Date): Quiz[] {
    return this.quizzes.findAll().filter((q) => q.isAvailable(now));
  }
  getAttemptsByStudent(studentId: string): quizAttempt[] {
    return this.attempts.findAll().filter((a) => a.getStudentId() === studentId);
  }
  startAttempt(attemptId: string, quizId: string, studentId: string, now: Date): quizAttempt | undefined {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || !quiz.isAvailable(now) || this.attempts.findById(attemptId)) return undefined;
    const already = this.attempts.findAll().some((a) => a.getQuizId() === quizId && a.getStudentId() === studentId);
    if (already) return undefined;
    const attempt = new quizAttempt(attemptId, quizId, studentId);
    this.attempts.save(attemptId, attempt);
    return attempt;
  }
  recordAnswer(attemptId: string, response: studentResponse): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz?.getQuestions().some((q) => q.getId() === response.getQuestionId())) return false;
    if (!attempt.recordResponse(response)) return false;
    this.attempts.save(attemptId, attempt);
    return true;
  }
  submitAttempt(attemptId: string, now: Date): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz || !attempt.submit(now, quiz.getDeadline())) return false;
    for (const question of quiz.getQuestions()) {
      const response = attempt.getResponses().find((r) => r.getQuestionId() === question.getId());
      if (!response) continue;
      const points = question.grade(response);
      if (points !== undefined) response.setAwardedPoints(points, question.getPoints());
    }
    this.attempts.save(attemptId, attempt);
    return true;
  }
}
```

## 19. src/services/GradingService.ts

```ts
import type { Quiz } from "../domain/Quiz";
import type { quizAttempt } from "../domain/quizAttempt";
import type { Repository } from "../storage/Repository";

export class GradingService {
  private quizzes: Repository<Quiz>;
  private attempts: Repository<quizAttempt>;
  constructor(quizzes: Repository<Quiz>, attempts: Repository<quizAttempt>) {
    this.quizzes = quizzes;
    this.attempts = attempts;
  }
  gradeWrittenResponse(attemptId: string, questionId: string, teacherId: string, points: number): boolean {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt || !attempt.isSubmitted()) return false;
    const quiz = this.quizzes.findById(attempt.getQuizId());
    if (!quiz || quiz.getTeacherId() !== teacherId) return false;
    const question = quiz.getQuestions().find((q) => q.getId() === questionId);
    const response = attempt.getResponses().find((r) => r.getQuestionId() === questionId);
    if (!question || !response || question.isAutoGraded() || response.isGraded()) return false;
    if (!response.setAwardedPoints(points, question.getPoints())) return false;
    this.attempts.save(attemptId, attempt);
    return true;
  }
  getSubmittedAttempts(): quizAttempt[] {
    return this.attempts.findAll().filter((a) => a.isSubmitted());
  }
  // undefined tant que la tentative n'est pas soumise et entièrement notée.
  getFinalScore(attemptId: string): number | undefined {
    const attempt = this.attempts.findById(attemptId);
    if (!attempt || !attempt.isSubmitted()) return undefined;
    if (attempt.getResponses().some((r) => !r.isGraded())) return undefined;
    return attempt.computeScore();
  }
}
```
