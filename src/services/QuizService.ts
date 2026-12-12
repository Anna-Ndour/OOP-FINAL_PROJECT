import { Quiz } from "../domain/Quiz";
import type { Question } from "../domain/Question";
import type { Repository } from "../storage/Repository";

export class QuizService {
  private quizzes: Repository<Quiz>;
  constructor(quizzes: Repository<Quiz>) { this.quizzes = quizzes; }

  // Optional parameters are appended: every original call site stays valid.
  createQuiz(id: string, teacherId: string, title: string, passingScore: number, deadline: Date, timeLimitMinutes?: number, description = '', instructions = ''): Quiz | undefined {
    if (this.quizzes.findById(id) || title.trim() === "" || passingScore < 0) return undefined;
    const quiz = new Quiz(id, teacherId, title, passingScore, deadline, timeLimitMinutes, description, instructions);
    this.quizzes.save(id, quiz);
    return quiz;
  }

  // teacherId is optional and appended: ownership is refused here, not in the UI.
  editQuiz(quizId: string, title: string, passingScore: number, deadline: Date, description?: string, instructions?: string, teacherId?: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || (teacherId && quiz.getTeacherId() !== teacherId)) return false;
    if (!quiz.update(title, passingScore, deadline, description, instructions)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }

  addQuestionToQuiz(quizId: string, question: Question, teacherId?: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || (teacherId && quiz.getTeacherId() !== teacherId) || !quiz.addQuestion(question)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }

  removeQuestionFromQuiz(quizId: string, questionId: string, teacherId?: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || (teacherId && quiz.getTeacherId() !== teacherId) || !quiz.removeQuestion(questionId)) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }

  publishQuiz(quizId: string, teacherId?: string): boolean {
    const quiz = this.quizzes.findById(quizId);
    if (!quiz || (teacherId && quiz.getTeacherId() !== teacherId) || !quiz.publish()) return false;
    this.quizzes.save(quizId, quiz);
    return true;
  }
}
