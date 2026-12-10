import type { QuizService } from "../services/QuizService";
import type { AuthService } from "../services/AuthService";
import type { StudentQuizService } from "../services/StudentQuizService";
import type { GradingService } from "../services/GradingService";
import type { Repository } from "../storage/Repository";
import type { QuizAttempt } from "../domain/QuizAttempt";

export interface AppServices {
  quizService: QuizService;
  auth: AuthService;
  studentQuiz: StudentQuizService;
  grading: GradingService;
  attempts: Repository<QuizAttempt>;
}
