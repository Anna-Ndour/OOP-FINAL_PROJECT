import { InMemoryRepository } from "./storage/InMemoryRepository";
import type { Repository } from "./storage/Repository";
import { Quiz } from "./domain/Quiz";
import { QuizAttempt } from "./domain/QuizAttempt";
import { GradingService } from "./services/GradingService";
import { GradingScreen } from "./ui/GradingScreen";
class QuizGradingApp {
  private readonly quizRepository: Repository<Quiz>;
  private readonly attemptRepository: Repository<QuizAttempt>;
  private readonly gradingService: GradingService;
  public constructor() {
    this.quizRepository = new InMemoryRepository<Quiz>();
    this.attemptRepository = new InMemoryRepository<QuizAttempt>();
    const quiz = Quiz.createDemoQuiz();
    const attempt = QuizAttempt.createDemoAttempt(quiz.getId());
    this.quizRepository.save(quiz);
    this.attemptRepository.save(attempt);
    this.gradingService = new GradingService(this.quizRepository, this.attemptRepository);
  }
  public render(root: HTMLElement): void { new GradingScreen(this.gradingService).render(root); }
}
export const app = new QuizGradingApp();
