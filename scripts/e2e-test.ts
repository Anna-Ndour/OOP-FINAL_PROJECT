import assert from 'node:assert/strict';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const base = process.env.TEST_URL || 'http://127.0.0.1:4000';
const stamp = Date.now();
const teacherEmail = `e2e-teacher-${stamp}@quizly.test`;
const studentEmail = `e2e-student-${stamp}@quizly.test`;

interface Reply { status: number; data: any; cookie: string }

async function call(method: string, path: string, body?: unknown, cookie = ''): Promise<Reply> {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const setCookie = response.headers.get('set-cookie') ?? '';
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, cookie: setCookie.split(';')[0] };
}

function check(label: string, condition: boolean): void {
  assert.ok(condition, `FAILED: ${label}`);
  console.log(`  ok  ${label}`);
}

async function main(): Promise<void> {
  console.log('Quizly end-to-end API test');
  console.log(`Target: ${base}\n`);

  const health = await call('GET', '/api/health');
  check('API health endpoint', health.status === 200 && health.data.status === 'ok');

  const teacher = await call('POST', '/api/auth/register', {
    role: 'Teacher', name: 'E2E Teacher', email: teacherEmail, password: 'Test@1234', department: 'Testing',
  });
  check('Teacher registration', teacher.status === 201 && teacher.data.user.role === 'Teacher');
  check('Teacher lands in Teacher role', (await call('GET', '/api/auth/me', undefined, teacher.cookie)).data.user.role === 'Teacher');

  const student = await call('POST', '/api/auth/register', {
    role: 'Student', name: 'E2E Student', email: studentEmail, password: 'Test@1234', matricule: 'E2E-1',
  });
  check('Student registration', student.status === 201 && student.data.user.role === 'Student');
  check('Student lands in Student role', (await call('GET', '/api/auth/me', undefined, student.cookie)).data.user.role === 'Student');

  check('Student cannot enter teacher area', (await call('GET', '/api/teacher/overview', undefined, student.cookie)).status === 403);
  check('Teacher cannot enter student area', (await call('GET', '/api/student/quizzes', undefined, teacher.cookie)).status === 403);
  check('Anonymous cannot enter dashboard', (await call('GET', '/api/teacher/overview')).status === 401);

  const created = await call('POST', '/api/teacher/quizzes', {
    title: 'E2E Assessment', description: 'Created by the automated test', instructions: 'Answer all questions',
    passingScore: 6, deadline: new Date(Date.now() + 7 * 24 * 3600_000).toISOString(), timeLimitMinutes: 30,
  }, teacher.cookie);
  check('Teacher creates a draft quiz', created.status === 201 && created.data.quiz.published === false);
  const quizId = created.data.quiz.id as string;

  const mcq = await call('POST', `/api/teacher/quizzes/${quizId}/questions`, {
    format: 'MCQ', prompt: 'Which answer is correct?', points: 4,
    options: [{ label: 'Wrong', isCorrect: false }, { label: 'Right', isCorrect: true }],
  }, teacher.cookie);
  check('Teacher adds an MCQ question', mcq.status === 201 && mcq.data.quiz.questions.length === 1);

  const written = await call('POST', `/api/teacher/quizzes/${quizId}/questions`, {
    format: 'Written', prompt: 'Explain your reasoning.', points: 6, rubric: 'Full marks for a complete explanation',
  }, teacher.cookie);
  check('Teacher adds a written question', written.status === 201 && written.data.quiz.questions.length === 2);

  const published = await call('POST', `/api/teacher/quizzes/${quizId}/publish`, undefined, teacher.cookie);
  check('Teacher publishes the quiz', published.status === 200 && published.data.quiz.published === true);
  check('Published quiz cannot be edited', (await call('PATCH', `/api/teacher/quizzes/${quizId}`, {
    title: 'Changed', description: '', instructions: '', passingScore: 6, deadline: new Date(Date.now() + 7 * 24 * 3600_000).toISOString(), timeLimitMinutes: 30,
  }, teacher.cookie)).status === 409);

  const available = await call('GET', '/api/student/quizzes', undefined, student.cookie);
  const offered = available.data.quizzes.find((quiz: any) => quiz.id === quizId);
  check('Student sees the published quiz', !!offered);
  check('Correct answers are hidden from students', offered.questions.every((question: any) => question.options.every((option: any) => !('isCorrect' in option))));

  const started = await call('POST', '/api/student/attempts', { quizId }, student.cookie);
  check('Student starts an attempt', started.status === 201);
  const attemptId = started.data.attempt.id as string;
  check('A student cannot start a second attempt', (await call('POST', '/api/student/attempts', { quizId }, student.cookie)).status === 200);

  const correctOption = published.data.quiz.questions.find((question: any) => question.format === 'MCQ').options.find((option: any) => option.isCorrect);
  await call('PATCH', `/api/student/attempts/${attemptId}/answers`, {
    questionId: published.data.quiz.questions[0].id, selectedOptionId: correctOption.id,
  }, student.cookie);
  await call('PATCH', `/api/student/attempts/${attemptId}/answers`, {
    questionId: published.data.quiz.questions[1].id, answerText: 'A complete written answer.',
  }, student.cookie);

  const submitted = await call('POST', `/api/student/attempts/${attemptId}/submit`, undefined, student.cookie);
  check('Student submits the assessment', submitted.status === 200 && submitted.data.attempt.submitted === true);
  check('Student cannot see marks before release', submitted.data.attempt.responses.every((response: any) => response.awardedPoints === null));
  check('Submitted answers cannot be changed', (await call('PATCH', `/api/student/attempts/${attemptId}/answers`, {
    questionId: published.data.quiz.questions[0].id, selectedOptionId: 'hacked',
  }, student.cookie)).status === 409);

  const teacherAttempts = await call('GET', '/api/teacher/attempts', undefined, teacher.cookie);
  check('Teacher sees the submission', teacherAttempts.data.attempts.some((attempt: any) => attempt.id === attemptId));
  const teacherAttempt = await call('GET', `/api/teacher/attempts/${attemptId}`, undefined, teacher.cookie);
  check('MCQ graded automatically', teacherAttempt.data.attempt.responses.find((response: any) => response.questionId === published.data.quiz.questions[0].id).awardedPoints === 4);
  check('Written answer waits for the teacher', teacherAttempt.data.attempt.responses.find((response: any) => response.questionId === published.data.quiz.questions[1].id).awardedPoints === null);

  const graded = await call('POST', `/api/teacher/attempts/${attemptId}/grade`, {
    questionId: published.data.quiz.questions[1].id, points: 6,
  }, teacher.cookie);
  check('Teacher grades the written answer', graded.status === 200 && graded.data.attempt.score === 10);
  check('A response cannot be graded twice', (await call('POST', `/api/teacher/attempts/${attemptId}/grade`, {
    questionId: published.data.quiz.questions[1].id, points: 6,
  }, teacher.cookie)).status === 409);
  check('Mark outside range is refused', (await call('POST', `/api/teacher/attempts/${attemptId}/grade`, {
    questionId: published.data.quiz.questions[0].id, points: 99,
  }, teacher.cookie)).status === 409);

  check('Results not visible before release', (await call('GET', `/api/student/results/${attemptId}`, undefined, student.cookie)).data.released === false);
  check('Teacher releases the results', (await call('POST', `/api/teacher/attempts/${attemptId}/release`, undefined, teacher.cookie)).status === 200);
  const released = await call('GET', `/api/student/results/${attemptId}`, undefined, student.cookie);
  check('Student sees the released score', released.data.released === true && released.data.result.score === 10);

  const performance = await call('GET', `/api/teacher/results/${quizId}`, undefined, teacher.cookie);
  check('Teacher sees quiz performance from real data', performance.data.result.submissions === 1 && performance.data.result.average === 10);

  check('Duplicate email is rejected', (await call('POST', '/api/auth/register', {
    role: 'Student', name: 'Duplicate', email: studentEmail, password: 'Test@1234', matricule: 'E2E-2',
  })).status === 409);
  check('Invalid credentials are rejected', (await call('POST', '/api/auth/login', { email: studentEmail, password: 'wrong-password' })).status === 401);
  check('Invalid registration is rejected', (await call('POST', '/api/auth/register', {
    role: 'Teacher', name: 'X', email: 'not-an-email', password: 'short',
  })).status === 400);

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'quizly', allowPublicKeyRetrieval: true,
  });
  try {
    const [rows] = await connection.query('SELECT * FROM attempts WHERE id = ?', [attemptId]);
    const [responses] = await connection.query('SELECT * FROM responses WHERE attempt_id = ?', [attemptId]);
    check('Attempt stored in MySQL', (rows as any[]).length === 1);
    check('Responses and marks stored in MySQL', (responses as any[]).length === 2);
  } finally {
    await connection.end();
  }

  console.log('\nAll end-to-end checks passed.');
  process.exit(0);
}

main().catch((error) => {
  console.error('\nE2E TEST FAILED:\n', error);
  process.exit(1);
});
