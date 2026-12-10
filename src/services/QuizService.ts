import { MCQQuestion } from "../domain/MCQQuestion";
import { Question } from "../domain/Question";
import { Quiz } from "../domain/Quiz";
import { ShortAnswerQuestion } from "../domain/ShortAnswerQuestion";
import { TrueFalseQuestion } from "../domain/TrueFalseQuestion";
import { WrittenQuestion } from "../domain/WrittenQuestion";
import { Repository } from "../storage/Repository";

export type QuestionInput =
  | {
      type: "mcq";
      prompt: string;
      points: number;
      choices: string[];
      correctChoiceIndex: number;
    }
  | {
      type: "true_false";
      prompt: string;
      points: number;
      correctAnswer: boolean | null;
    }
  | {
      type: "short_answer";
      prompt: string;
      points: number;
      expectedAnswer: string;
    }
  | {
      type: "written";
      prompt: string;
      points: number;
    };

export type CreateQuizResult =
  | { ok: true; quiz: Quiz }
  | { ok: false; reason: string };

export class QuizService {
  private readonly quizzes: Repository<Quiz>;
  private nextQuizNumber: number;
  private nextQuestionNumber: number;

  constructor(quizzes: Repository<Quiz>) {
    this.quizzes = quizzes;
    this.nextQuizNumber = 1;
    this.nextQuestionNumber = 1;
  }

  createQuestion(input: QuestionInput): Question {
    const id = `Q${this.nextQuestionNumber++}`;
    switch (input.type) {
      case "mcq":
        return new MCQQuestion(
          id,
          input.prompt,
          input.points,
          input.choices,
          input.correctChoiceIndex
        );
      case "true_false":
        return new TrueFalseQuestion(
          id,
          input.prompt,
          input.points,
          input.correctAnswer
        );
      case "short_answer":
        return new ShortAnswerQuestion(
          id,
          input.prompt,
          input.points,
          input.expectedAnswer
        );
      case "written":
        return new WrittenQuestion(id, input.prompt, input.points);
    }
  }

  createQuiz(
    teacherId: string,
    title: string,
    timeLimit: number,
    passingScore: number,
    questionInputs: QuestionInput[]
  ): CreateQuizResult {
    const id = `QUIZ-${this.nextQuizNumber++}`;
    const quiz = new Quiz(id, teacherId, title, timeLimit, passingScore);

    if (timeLimit > 0) {
      quiz.setTimer(timeLimit);
    }

    for (const input of questionInputs) {
      const question = this.createQuestion(input);
      const validationError = question.validate();
      if (validationError !== null) {
        return { ok: false, reason: validationError };
      }
      quiz.addQuestion(question);
    }

    const readyError = quiz.validateReady();
    if (readyError !== null) {
      return { ok: false, reason: readyError };
    }

    quiz.publish(); // ADDED: creating a valid quiz publishes it
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  addQuestionToQuiz(quizId: string, input: QuestionInput): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) {
      return { ok: false, reason: "Quiz not found" };
    }
    const question = this.createQuestion(input);
    const validationError = question.validate();
    if (validationError !== null) {
      return { ok: false, reason: validationError };
    }
    quiz.addQuestion(question);
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  editQuiz(
    quizId: string,
    title: string,
    timeLimit: number,
    passingScore: number
  ): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) {
      return { ok: false, reason: "Quiz not found" };
    }
    const updateError = quiz.updateDetails(title, timeLimit, passingScore);
    if (updateError !== null) {
      return { ok: false, reason: updateError };
    }
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  removeQuestionFromQuiz(
    quizId: string,
    questionId: string
  ): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) {
      return { ok: false, reason: "Quiz not found" };
    }
    const removeError = quiz.removeQuestion(questionId);
    if (removeError !== null) {
      return { ok: false, reason: removeError };
    }
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  getAllQuizzes(): Quiz[] {
    return this.quizzes.findAll();
  }
}
