import { getPool, withTransaction, type Row } from '../src/storage/mysql';
import { MySQLRepository } from '../src/storage/MySQLRepository';
import { Quiz } from '../src/domain/Quiz';
import { MCQQuestion } from '../src/domain/MCQQuestion';
import { writtenQuestion } from '../src/domain/writtenQuestion';
import { answerOption } from '../src/domain/answerOption';
import { quizAttempt } from '../src/domain/quizAttempt';
import { MCQResponse } from '../src/domain/MCQResponse';
import { writtenResponse } from '../src/domain/writtenResponse';
import { Teacher } from '../src/domain/Teacher';
import { Student } from '../src/domain/Student';
import { QuizService } from '../src/services/QuizService';
import { StudentQuizService } from '../src/services/StudentQuizService';
import { GradingService } from '../src/services/GradingService';
import { authService } from '../src/services/authService';
import type { User } from '../src/domain/User';

const num = (value: unknown): number => Number(value);
const date = (value: unknown): Date => (value instanceof Date ? value : new Date(String(value)));

export interface NewUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'Teacher' | 'Student';
  department?: string | null;
  matricule?: string | null;
}

export interface Store {
  quizzes: MySQLRepository<Quiz>;
  attempts: MySQLRepository<quizAttempt>;
  quizService: QuizService;
  studentQuizService: StudentQuizService;
  gradingService: GradingService;
  auth: authService;
  flush(): Promise<void>;
  reload(): Promise<void>;
  createUser(input: NewUser): Promise<void>;
  findUserByEmail(email: string): Promise<Row | undefined>;
  isReleased(attemptId: string): boolean;
  release(attemptId: string): void;
  startedAt(attemptId: string): Date | undefined;
  rememberStart(attemptId: string, at: Date): void;
}

async function loadQuizzes(): Promise<Array<{ id: string; entity: Quiz }>> {
  const pool = getPool();
  const [quizRows] = await pool.query('SELECT * FROM quizzes ORDER BY created_at, id');
  const [questionRows] = await pool.query('SELECT * FROM questions ORDER BY quiz_id, sort_order');
  const [optionRows] = await pool.query('SELECT * FROM answer_options ORDER BY question_id, sort_order');

  const optionsByQuestion = new Map<string, answerOption[]>();
  for (const row of optionRows as Row[]) {
    const list = optionsByQuestion.get(row.question_id) ?? [];
    list.push(new answerOption(row.id, row.label, Boolean(row.is_correct)));
    optionsByQuestion.set(row.question_id, list);
  }

  const questionsByQuiz = new Map<string, any[]>();
  for (const row of questionRows as Row[]) {
    const question = row.type === 'MCQ'
      ? new MCQQuestion(row.id, row.prompt, num(row.points), optionsByQuestion.get(row.id) ?? [])
      : new writtenQuestion(row.id, row.prompt, num(row.points), row.rubric ?? '');
    const list = questionsByQuiz.get(row.quiz_id) ?? [];
    list.push(question);
    questionsByQuiz.set(row.quiz_id, list);
  }

  return (quizRows as Row[]).map((row) => {
    const quiz = new Quiz(
      row.id,
      row.teacher_id,
      row.title,
      num(row.passing_score),
      date(row.deadline),
      row.time_limit_minutes == null ? undefined : num(row.time_limit_minutes),
      row.description ?? '',
      row.instructions ?? '',
    );
    for (const question of questionsByQuiz.get(row.id) ?? []) {
      // addQuestion() keeps the original validation and refusal rules active.
      quiz.addQuestion(question);
    }
    if (row.published) quiz.publish();
    return { id: row.id, entity: quiz };
  });
}

async function persistQuiz(id: string, quiz: Quiz): Promise<void> {
  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO quizzes (id, teacher_id, title, description, instructions, passing_score, time_limit_minutes, deadline, published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), instructions=VALUES(instructions),
         passing_score=VALUES(passing_score), time_limit_minutes=VALUES(time_limit_minutes), deadline=VALUES(deadline), published=VALUES(published)`,
      [id, quiz.getTeacherId(), quiz.getTitle(), quiz.getDescription(), quiz.getInstructions(),
        quiz.getPassingScore(), quiz.getTimeLimitMinutes() ?? null, quiz.getDeadline(), quiz.isPublished() ? 1 : 0],
    );
    await connection.execute('DELETE FROM questions WHERE quiz_id = ?', [id]);
    const questions = quiz.getQuestions();
    for (let index = 0; index < questions.length; index++) {
      const question = questions[index];
      await connection.execute(
        'INSERT INTO questions (id, quiz_id, type, prompt, points, rubric, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [question.getId(), id, question.getFormat(), question.getPrompt(), question.getPoints(),
          question.getFormat() === 'Written' ? (question as writtenQuestion).getRubric() : null, index],
      );
      if (question.getFormat() === 'MCQ') {
        const options = (question as MCQQuestion).getOptions();
        for (let optionIndex = 0; optionIndex < options.length; optionIndex++) {
          const option = options[optionIndex];
          await connection.execute(
            'INSERT INTO answer_options (id, question_id, label, is_correct, sort_order) VALUES (?, ?, ?, ?, ?)',
            [option.getId(), question.getId(), option.getLabel(), option.isCorrectOption() ? 1 : 0, optionIndex],
          );
        }
      }
    }
  });
}

export async function createStore(): Promise<Store> {
  const pool = getPool();
  const released = new Map<string, boolean>();
  const starts = new Map<string, Date>();

  const quizzes = new MySQLRepository<Quiz>({
    loadAll: loadQuizzes,
    persist: persistQuiz,
  });

  const attempts = new MySQLRepository<quizAttempt>({
    loadAll: async () => {
      const [attemptRows] = await pool.query('SELECT * FROM attempts ORDER BY started_at, id');
      const [responseRows] = await pool.query('SELECT * FROM responses');
      const [quizRows] = await pool.query('SELECT id, deadline FROM quizzes');
      const deadlines = new Map((quizRows as Row[]).map((row) => [row.id as string, date(row.deadline)]));

      const responsesByAttempt = new Map<string, Row[]>();
      for (const row of responseRows as Row[]) {
        const list = responsesByAttempt.get(row.attempt_id) ?? [];
        list.push(row);
        responsesByAttempt.set(row.attempt_id, list);
      }

      return (attemptRows as Row[]).map((row) => {
        const attempt = new quizAttempt(row.id, row.quiz_id, row.student_id);
        for (const responseRow of responsesByAttempt.get(row.id) ?? []) {
          const response = responseRow.type === 'MCQ'
            ? new MCQResponse(responseRow.question_id, responseRow.selected_option_id ?? '')
            : new writtenResponse(responseRow.question_id, responseRow.answer_text ?? '');
          if (responseRow.awarded_points != null) {
            // The maximum is not needed for hydration: the value was validated when stored.
            response.setAwardedPoints(num(responseRow.awarded_points), num(responseRow.awarded_points));
          }
          attempt.recordResponse(response);
        }
        const deadline = deadlines.get(row.quiz_id) ?? date(row.submitted_at ?? new Date());
        if (row.submitted) {
          const submittedAt = date(row.submitted_at ?? deadline);
          if (!attempt.submit(submittedAt, deadline)) {
            attempt.submit(deadline, deadline);
          }
        }
        released.set(row.id, Boolean(row.results_released));
        starts.set(row.id, date(row.started_at));
        return { id: row.id, entity: attempt };
      });
    },
    persist: async (id, attempt) => {
      await withTransaction(async (connection) => {
        await connection.execute(
          `INSERT INTO attempts (id, quiz_id, student_id, submitted, submitted_at, results_released, started_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE submitted=VALUES(submitted), submitted_at=VALUES(submitted_at),
             results_released=VALUES(results_released), started_at=VALUES(started_at)`,
          [id, attempt.getQuizId(), attempt.getStudentId(), attempt.isSubmitted() ? 1 : 0,
            attempt.getSubmittedAt() ?? null, released.get(id) ? 1 : 0, starts.get(id) ?? new Date()],
        );
        await connection.execute('DELETE FROM responses WHERE attempt_id = ?', [id]);
        for (const response of attempt.getResponses()) {
          await connection.execute(
            `INSERT INTO responses (attempt_id, question_id, type, selected_option_id, answer_text, awarded_points)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, response.getQuestionId(), response instanceof MCQResponse ? 'MCQ' : 'Written',
              response instanceof MCQResponse ? response.getSelectedOptionId() : null,
              response instanceof writtenResponse ? response.getAnswerText() : null,
              response.getAwardedPoints() ?? null],
          );
        }
      });
    },
  });

  const auth = new authService();
  const [userRows] = await pool.query('SELECT * FROM users');
  for (const row of userRows as Row[]) {
    const user: User = row.role === 'Teacher'
      ? new Teacher(row.id, row.name, row.email, row.department ?? '')
      : new Student(row.id, row.name, row.email, row.matricule ?? '');
    if (row.role === 'Teacher') auth.registerTeacher(user.getId(), user.getName(), user.getEmail(), (user as Teacher).getDepartment());
    else auth.registerStudent(user.getId(), user.getName(), user.getEmail(), (user as Student).getMatricule());
  }

  await quizzes.load();
  await attempts.load();

  const quizService = new QuizService(quizzes);
  const studentQuizService = new StudentQuizService(quizzes, attempts);
  const gradingService = new GradingService(quizzes, attempts);

  return {
    quizzes,
    attempts,
    quizService,
    studentQuizService,
    gradingService,
    auth,
    async flush() {
      await quizzes.flush();
      await attempts.flush();
    },
    async reload() {
      await quizzes.load();
      await attempts.load();
    },
    async createUser(input) {
      await pool.execute(
        'INSERT INTO users (id, name, email, password_hash, role, department, matricule) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [input.id, input.name, input.email.toLowerCase(), input.passwordHash, input.role, input.department ?? null, input.matricule ?? null],
      );
      if (input.role === 'Teacher') {
        auth.registerTeacher(input.id, input.name, input.email.toLowerCase(), input.department ?? '');
      } else {
        auth.registerStudent(input.id, input.name, input.email.toLowerCase(), input.matricule ?? '');
      }
    },
    async findUserByEmail(email) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email.toLowerCase()]);
      return (rows as Row[])[0];
    },
    isReleased: (attemptId) => released.get(attemptId) ?? false,
    release(attemptId) {
      released.set(attemptId, true);
      const attempt = attempts.findById(attemptId);
      if (attempt) attempts.save(attemptId, attempt);
    },
    startedAt: (attemptId) => starts.get(attemptId),
    rememberStart(attemptId, at) { starts.set(attemptId, at); },
  };
}
