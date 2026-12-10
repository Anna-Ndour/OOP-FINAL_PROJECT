import { InMemoryRepository } from "./storage/InMemoryRepository";
import { LocalStorageRepository } from "./storage/LocalStorageRepository";
import type { Repository } from "./storage/Repository";
import type { User } from "./domain/User";
import { Quiz } from "./domain/Quiz";
import type { Question, SerializedQuestion } from "./domain/Question";
import { MCQQuestion } from "./domain/MCQQuestion";
import { TrueFalseQuestion } from "./domain/TrueFalseQuestion";
import { ShortAnswerQuestion } from "./domain/ShortAnswerQuestion";
import { WrittenQuestion } from "./domain/WrittenQuestion";
import { QuizAttempt } from "./domain/QuizAttempt";
import type { SerializedResponse, StudentResponse } from "./domain/StudentResponse";
import { TextResponse } from "./domain/TextResponse";
import { WrittenResponse } from "./domain/WrittenResponse";
import { Student } from "./domain/Student";
import { Teacher } from "./domain/Teacher";
import { QuizService } from "./services/QuizService";
import { AuthService } from "./services/AuthService";
import { StudentQuizService } from "./services/StudentQuizService";
import { GradingService } from "./services/GradingService";
import { AppShell } from "./ui/AppShell";

interface StoredQuiz {
  id: string;
  teacherId: string;
  title: string;
  timeLimit: number;
  passingScore: number;
  published: boolean;
  questions: SerializedQuestion[];
}

interface StoredAttempt {
  id: string;
  studentId: string;
  quizId: string;
  deadline: string;
  submitDate: string | null;
  responses: SerializedResponse[];
}

function serializeQuiz(quiz: Quiz): StoredQuiz {
  return {
    id: quiz.getId(),
    teacherId: quiz.getTeacherId(),
    title: quiz.getTitle(),
    timeLimit: quiz.getTimeLimit(),
    passingScore: quiz.getPassingScore(),
    published: quiz.isPublished(),
    questions: quiz.getQuestions().map((question) => question.toRecord())
  };
}

function deserializeQuestion(raw: SerializedQuestion): Question {
  switch (raw.type) {
    case "mcq":
      return new MCQQuestion(raw.id, raw.prompt, raw.points, raw.choices, raw.correctChoiceIndex);
    case "true_false":
      return new TrueFalseQuestion(raw.id, raw.prompt, raw.points, raw.correctAnswer);
    case "short_answer":
      return new ShortAnswerQuestion(raw.id, raw.prompt, raw.points, raw.expectedAnswer);
    case "written":
      return new WrittenQuestion(raw.id, raw.prompt, raw.points);
  }
}

function deserializeQuiz(raw: unknown): Quiz {
  const data = raw as StoredQuiz;
  const quiz = new Quiz(data.id, data.teacherId, data.title, data.timeLimit, data.passingScore);
  for (const question of data.questions) quiz.addQuestion(deserializeQuestion(question));
  if (data.published) quiz.publish();
  return quiz;
}

function serializeAttempt(attempt: QuizAttempt): StoredAttempt {
  return {
    id: attempt.getId(),
    studentId: attempt.getStudentId(),
    quizId: attempt.getQuizId(),
    deadline: attempt.getDeadline().toISOString(),
    submitDate: attempt.getSubmitDate()?.toISOString() ?? null,
    responses: attempt.getResponses().map((response) => response.toRecord())
  };
}

function deserializeResponse(raw: SerializedResponse): StudentResponse {
  const response =
    raw.kind === "written"
      ? new WrittenResponse(raw.id, raw.questionId, raw.responseText)
      : new TextResponse(raw.id, raw.questionId, raw.responseText);
  if (raw.awardedPoints !== null) {
    response.applyGrade({ graded: true, pointsEarned: raw.awardedPoints, status: "graded" });
  }
  return response;
}

function deserializeAttempt(raw: unknown): QuizAttempt {
  const data = raw as StoredAttempt;
  const responses = data.responses.map(deserializeResponse);
  const attempt = new QuizAttempt(
    data.id,
    data.studentId,
    data.quizId,
    new Date(data.deadline),
    responses
  );
  if (data.submitDate !== null) attempt.submit(new Date(data.submitDate));
  return attempt;
}

function nextAttemptNumber(attempts: QuizAttempt[]): number {
  let max = 0;
  for (const attempt of attempts) {
    const match = /(\d+)$/.exec(attempt.getId());
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max + 1;
}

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
    this.quizzes = new LocalStorageRepository<Quiz>("quiz_engine_quizzes", serializeQuiz, deserializeQuiz);
    this.attempts = new LocalStorageRepository<QuizAttempt>(
      "quiz_engine_attempts",
      serializeAttempt,
      deserializeAttempt
    );
    this.zeroGrades = new Map<string, number>();

    this.users.save(new Student("student-001", "Awa Ndiaye", "student@example.com", "pass"));
    this.users.save(new Teacher("teacher-001", "Moussa Sow", "teacher@example.com", "pass"));

    this.quizService = new QuizService(this.quizzes);
    this.auth = new AuthService(this.users);
    this.studentQuiz = new StudentQuizService(
      this.quizzes,
      (attempt) => this.attempts.save(attempt),
      (studentId, quizId, grade) => this.zeroGrades.set(`${studentId}:${quizId}`, grade),
      nextAttemptNumber(this.attempts.findAll())
    );
    this.grading = new GradingService(this.quizzes, this.attempts);
    if (this.quizzes.findAll().length === 0) {
      this.seed();
    }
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
