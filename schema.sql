-- Quizly — MySQL schema
-- Run with: npm run db:setup

CREATE DATABASE IF NOT EXISTS quizly CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quizly;

CREATE TABLE IF NOT EXISTS users (
  id           VARCHAR(64)  NOT NULL PRIMARY KEY,
  name         VARCHAR(120) NOT NULL,
  email        VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role         ENUM('Teacher','Student') NOT NULL,
  department   VARCHAR(120) NULL,
  matricule    VARCHAR(120) NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizzes (
  id                VARCHAR(64) NOT NULL PRIMARY KEY,
  teacher_id        VARCHAR(64) NOT NULL,
  title             VARCHAR(200) NOT NULL,
  description       TEXT NULL,
  instructions      TEXT NULL,
  passing_score     DECIMAL(10,2) NOT NULL DEFAULT 0,
  time_limit_minutes INT NULL,
  deadline          DATETIME NOT NULL,
  published         TINYINT(1) NOT NULL DEFAULT 0,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_quizzes_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_quizzes_teacher (teacher_id),
  INDEX idx_quizzes_published (published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS questions (
  id         VARCHAR(64) NOT NULL PRIMARY KEY,
  quiz_id    VARCHAR(64) NOT NULL,
  type       ENUM('MCQ','Written') NOT NULL,
  prompt     TEXT NOT NULL,
  points     DECIMAL(10,2) NOT NULL,
  rubric     TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_questions_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
  INDEX idx_questions_quiz (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS answer_options (
  id          VARCHAR(64) NOT NULL PRIMARY KEY,
  question_id VARCHAR(64) NOT NULL,
  label       TEXT NOT NULL,
  is_correct  TINYINT(1) NOT NULL DEFAULT 0,
  sort_order  INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_options_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  INDEX idx_options_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attempts (
  id               VARCHAR(64) NOT NULL PRIMARY KEY,
  quiz_id          VARCHAR(64) NOT NULL,
  student_id       VARCHAR(64) NOT NULL,
  submitted        TINYINT(1) NOT NULL DEFAULT 0,
  submitted_at     DATETIME NULL,
  results_released TINYINT(1) NOT NULL DEFAULT 0,
  started_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attempts_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
  CONSTRAINT fk_attempts_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_attempt_quiz_student (quiz_id, student_id),
  INDEX idx_attempts_quiz (quiz_id),
  INDEX idx_attempts_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS responses (
  attempt_id         VARCHAR(64) NOT NULL,
  question_id        VARCHAR(64) NOT NULL,
  type               ENUM('MCQ','Written') NOT NULL,
  selected_option_id VARCHAR(64) NULL,
  answer_text        TEXT NULL,
  awarded_points     DECIMAL(10,2) NULL,
  PRIMARY KEY (attempt_id, question_id),
  CONSTRAINT fk_responses_attempt FOREIGN KEY (attempt_id) REFERENCES attempts(id) ON DELETE CASCADE,
  CONSTRAINT fk_responses_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  INDEX idx_responses_attempt (attempt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
