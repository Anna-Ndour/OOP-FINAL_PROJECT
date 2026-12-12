import type { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Spinner, ToastProvider } from './components/ui';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { TeacherDashboard } from './pages/teacher/Dashboard';
import { Quizzes } from './pages/teacher/Quizzes';
import { QuizEditor } from './pages/teacher/QuizEditor';
import { Attempts as TeacherAttempts } from './pages/teacher/Attempts';
import { AttemptDetail } from './pages/teacher/AttemptDetail';
import { Results as TeacherResults } from './pages/teacher/Results';
import { StudentDashboard } from './pages/student/Dashboard';
import { StudentQuizzes } from './pages/student/Quizzes';
import { TakeQuiz } from './pages/student/Take';
import { StudentAttempts } from './pages/student/Attempts';
import { StudentResult } from './pages/student/Result';
import type { Role } from './types';

function Guard({ role, children }: { role: Role; children: ReactElement }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={user.role === 'Teacher' ? '/teacher' : '/student'} replace />;
  return children;
}

function Routing() {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ minHeight: '100vh' }}>Loading Quizly…</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const home = user.role === 'Teacher' ? '/teacher' : '/student';
  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} replace />} />
      <Route path="/login" element={<Navigate to={home} replace />} />
      <Route path="/register" element={<Navigate to={home} replace />} />
      <Route path="/teacher" element={<Guard role="Teacher"><TeacherDashboard /></Guard>} />
      <Route path="/teacher/quizzes" element={<Guard role="Teacher"><Quizzes /></Guard>} />
      <Route path="/teacher/quizzes/:id" element={<Guard role="Teacher"><QuizEditor /></Guard>} />
      <Route path="/teacher/attempts" element={<Guard role="Teacher"><TeacherAttempts /></Guard>} />
      <Route path="/teacher/attempts/:id" element={<Guard role="Teacher"><AttemptDetail /></Guard>} />
      <Route path="/teacher/results/:quizId" element={<Guard role="Teacher"><TeacherResults /></Guard>} />
      <Route path="/student" element={<Guard role="Student"><StudentDashboard /></Guard>} />
      <Route path="/student/quizzes" element={<Guard role="Student"><StudentQuizzes /></Guard>} />
      <Route path="/student/quiz/:quizId" element={<Guard role="Student"><TakeQuiz /></Guard>} />
      <Route path="/student/attempts" element={<Guard role="Student"><StudentAttempts /></Guard>} />
      <Route path="/student/result/:attemptId" element={<Guard role="Student"><StudentResult /></Guard>} />
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routing />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
