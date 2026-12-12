import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { createStore } from '../server/store';
import { MCQQuestion } from '../src/domain/MCQQuestion';
import { writtenQuestion } from '../src/domain/writtenQuestion';
import { answerOption } from '../src/domain/answerOption';

async function main(): Promise<void> {
  const store = await createStore();

  const teacherEmail = 'teacher@quizly.demo';
  const studentEmail = 'student@quizly.demo';

  if (!await store.findUserByEmail(teacherEmail)) {
    await store.createUser({
      id: 'demo-teacher', name: 'Dr. Amina Diallo', email: teacherEmail,
      passwordHash: await bcrypt.hash('Teacher@123', 12), role: 'Teacher', department: 'Computer Science',
    });
  }
  if (!await store.findUserByEmail(studentEmail)) {
    await store.createUser({
      id: 'demo-student', name: 'Moussa Ba', email: studentEmail,
      passwordHash: await bcrypt.hash('Student@123', 12), role: 'Student', matricule: 'STU-2026-014',
    });
  }

  const existing = store.quizzes.findAll().filter((quiz) => quiz.getTeacherId() === 'demo-teacher');
  if (existing.length === 0) {
    const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const quiz = store.quizService.createQuiz(
      `q_${randomUUID()}`, 'demo-teacher', 'Web Foundations — Midterm', 12, deadline, 45,
      'A short assessment on the foundations of the web platform.',
      'Answer every question. MCQ questions are graded automatically; written answers are graded by your teacher.',
    );
    if (quiz) {
      store.quizService.addQuestionToQuiz(quiz.getId(), new MCQQuestion(`qn_${randomUUID()}`, 'What does HTTP status 404 mean?', 4, [
        new answerOption(`op_${randomUUID()}`, 'Server error', false),
        new answerOption(`op_${randomUUID()}`, 'Not found', true),
        new answerOption(`op_${randomUUID()}`, 'Unauthorized', false),
      ]));
      store.quizService.addQuestionToQuiz(quiz.getId(), new MCQQuestion(`qn_${randomUUID()}`, 'Which language structures a web page?', 4, [
        new answerOption(`op_${randomUUID()}`, 'HTML', true),
        new answerOption(`op_${randomUUID()}`, 'CSS', false),
        new answerOption(`op_${randomUUID()}`, 'SQL', false),
      ]));
      store.quizService.addQuestionToQuiz(quiz.getId(), new writtenQuestion(`qn_${randomUUID()}`, 'Explain, in your own words, the difference between a client and a server.', 12,
        'Award full marks for a clear description of the request/response relationship; partial marks for a partial explanation.'));
      store.quizService.publishQuiz(quiz.getId());

      const draft = store.quizService.createQuiz(
        `q_${randomUUID()}`, 'demo-teacher', 'Database Design — Draft', 0,
        new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), undefined,
        'Draft in progress: add questions before publishing.', 'Work in progress.',
      );
      if (draft) {
        store.quizService.addQuestionToQuiz(draft.getId(), new MCQQuestion(`qn_${randomUUID()}`, 'What does a primary key identify?', 5, [
          new answerOption(`op_${randomUUID()}`, 'A unique row', true),
          new answerOption(`op_${randomUUID()}`, 'A table index', false),
        ]));
      }
    }
  }

  await store.flush();
  console.log('Demo accounts and sample quizzes are ready.');
  console.log('Teacher: teacher@quizly.demo / Teacher@123');
  console.log('Student: student@quizly.demo / Student@123');
  process.exit(0);
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
