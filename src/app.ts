import { InMemoryRepository } from "./storage/InMemoryRepository";
import type { Repository } from "./storage/Repository";
import type { User } from "./domain/User";
import type { Quiz } from "./domain/Quiz";
import { QuizAttempt } from "./domain/QuizAttempt";
import { Student } from "./domain/Student";
import { Teacher } from "./domain/Teacher";
import { QuizService } from "./services/QuizService";
import { AuthService } from "./services/AuthService";
import { StudentQuizService } from "./services/StudentQuizService";
import { GradingService } from "./services/GradingService";
import { AppShell } from "./ui/AppShell";

class QuizExamApplication {
  private readonly users: Repository<User>;
  private readonly quizzes: Repository<Quiz>;
  public readonly attempts: Repository<QuizAttempt>;
  private readonly zeroGrades: Map<string, number>;

  public readonly quizService: QuizService;
  public readonly auth: AuthService;
  public readonly studentQuiz: StudentQuizService;
  public readonly grading: GradingService;

  public constructor() {
    this.users = new InMemoryRepository<User>();
    this.quizzes = new InMemoryRepository<Quiz>();
    this.attempts = new InMemoryRepository<QuizAttempt>();
    this.zeroGrades = new Map<string, number>();

    this.users.save(new Student("student-001", "Awa Ndiaye", "student@example.com", "pass"));
    this.users.save(new Teacher("teacher-001", "Moussa Sow", "teacher@example.com", "pass"));

    this.quizService = new QuizService(this.quizzes);
    this.auth = new AuthService(this.users);
    this.studentQuiz = new StudentQuizService(
      this.quizzes,
      (attempt) => this.attempts.save(attempt),
      (studentId, quizId, grade) => this.zeroGrades.set(`${studentId}:${quizId}`, grade)
    );
    this.grading = new GradingService(this.quizzes, this.attempts);
    this.seed();
  }

  public render(root: HTMLElement): void {
    new AppShell(this).render(root);
  }

  private seed(): void {
    const created = this.quizService.createQuiz("teacher-001", "Web Development Basics", 30, 10, [
      { type: "mcq", prompt: "Which language runs in the browser?", points: 5, choices: ["Python", "JavaScript", "C"], correctChoiceIndex: 1 },
      { type: "true_false", prompt: "TypeScript is a superset of JavaScript.", points: 5, correctAnswer: true },
      { type: "short_answer", prompt: "What does API stand for?", points: 5, expectedAnswer: "Application Programming Interface" },
      { type: "written", prompt: "Explain why testing matters.", points: 10 }
    ]);
    if (!created.ok) throw new Error(created.reason);
    const quiz = created.quiz;
    const answers = ["1", "true", "Application Programming Interface", "Testing catches defects early."];
    const now = new Date();

    const makeAttempt = (start: Date, submitAt: Date): QuizAttempt => {
      const attempt = this.studentQuiz.createAttempt("student-001", quiz, start);
      const responses = quiz.getQuestions().map((question, index) =>
        this.studentQuiz.createResponse(`R-${attempt.getId()}-${index + 1}`, question, answers[index] ?? "")
      );
      for (const response of responses) this.studentQuiz.saveAnswer(attempt, response);
      const pairs = quiz.getQuestions().map((question, index) => ({ question, response: responses[index] }));
      const submitted = this.studentQuiz.submitQuiz(attempt, pairs, submitAt);
      if (!submitted.ok) throw new Error(submitted.reason);
      this.attempts.save(attempt);
      return attempt;
    };

    makeAttempt(new Date(now.getTime() - 5 * 60 * 1000), new Date(now.getTime() - 4 * 60 * 1000));
    const past = makeAttempt(
      new Date(now.getTime() - 3 * 60 * 60 * 1000),
      new Date(now.getTime() - 2 * 60 * 60 * 1000 - 50 * 60 * 1000)
    );
    this.grading.gradeQuizAttempt("teacher-001", past.getId(), { Q4: 8 });
  }
}

export const app = new QuizExamApplication();
