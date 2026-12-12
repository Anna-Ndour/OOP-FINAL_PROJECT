import type { Quiz } from '../src/domain/Quiz';
import type { MCQQuestion } from '../src/domain/MCQQuestion';
import type { writtenQuestion } from '../src/domain/writtenQuestion';
import type { quizAttempt } from '../src/domain/quizAttempt';
import type { MCQResponse } from '../src/domain/MCQResponse';
import type { writtenResponse } from '../src/domain/writtenResponse';
import type { User } from '../src/domain/User';
import type { Store } from './store';

export function userDto(user: User) {
  const extra: Record<string, unknown> = {};
  if (user.getRole() === 'Teacher') extra.department = (user as any).getDepartment();
  if (user.getRole() === 'Student') extra.matricule = (user as any).getMatricule();
  return { id: user.getId(), name: user.getName(), email: user.getEmail(), role: user.getRole(), ...extra };
}

/** withAnswers is true for the teacher and for a student after the deadline (rule M2-R4). */
export function quizDto(quiz: Quiz, withAnswers = false) {
  return {
    id: quiz.getId(),
    teacherId: quiz.getTeacherId(),
    title: quiz.getTitle(),
    description: quiz.getDescription(),
    instructions: quiz.getInstructions(),
    passingScore: quiz.getPassingScore(),
    timeLimitMinutes: quiz.getTimeLimitMinutes() ?? null,
    deadline: quiz.getDeadline().toISOString(),
    published: quiz.isPublished(),
    totalPoints: quiz.getTotalPoints(),
    questionCount: quiz.getQuestions().length,
    questions: quiz.getQuestions().map((question, index) => {
      const base: Record<string, unknown> = {
        id: question.getId(),
        number: index + 1,
        prompt: question.getPrompt(),
        points: question.getPoints(),
        format: question.getFormat(),
        rubric: question.getFormat() === 'Written' ? (question as writtenQuestion).getRubric() : null,
      };
      base.options = (question as MCQQuestion).getOptions?.().map((option) => ({
        id: option.getId(),
        label: option.getLabel(),
        ...(withAnswers ? { isCorrect: option.isCorrectOption() } : {}),
      })) ?? [];
      return base;
    }),
  };
}

export function attemptDto(attempt: quizAttempt, quiz: Quiz, store: Store, withAnswers = false) {
  const score = store.gradingService.getFinalScore(attempt.getId());
  const pending = attempt.getResponses().filter((response) => !response.isGraded()).length;
  return {
    id: attempt.getId(),
    quizId: attempt.getQuizId(),
    studentId: attempt.getStudentId(),
    quizTitle: quiz.getTitle(),
    submitted: attempt.isSubmitted(),
    submittedAt: attempt.getSubmittedAt()?.toISOString() ?? null,
    startedAt: store.startedAt(attempt.getId())?.toISOString() ?? null,
    totalPoints: quiz.getTotalPoints(),
    passingScore: quiz.getPassingScore(),
    timeLimitMinutes: quiz.getTimeLimitMinutes() ?? null,
    score: score ?? null,
    pending,
    released: store.isReleased(attempt.getId()),
    responses: attempt.getResponses().map((response) => ({
      questionId: response.getQuestionId(),
      awardedPoints: response.getAwardedPoints() ?? null,
      graded: response.isGraded(),
      selectedOptionId: 'getSelectedOptionId' in response ? (response as MCQResponse).getSelectedOptionId() : null,
      answerText: 'getAnswerText' in response ? (response as writtenResponse).getAnswerText() : null,
    })),
    // Questions are always sent so a student can answer them; correct options
    // are only included when withAnswers is true (after the deadline / teacher).
    questions: quizDto(quiz, withAnswers).questions,
  };
}
