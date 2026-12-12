import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';

export function Landing() {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="brand"><span className="brand-mark"><Sparkles size={19} /></span>Quizly</div>
        <div className="auth-pitch">
          <h1>Assessments that feel effortless.</h1>
          <p>Create thoughtful quizzes, take them with focus, and get meaningful results — all in one calm workspace built for teaching and learning.</p>
          <div className="auth-features">
            <div className="auth-feature"><span><ClipboardCheck size={16} /></span>Automatic and manual grading, together</div>
            <div className="auth-feature"><span><GraduationCap size={16} /></span>Distinct spaces for teachers and students</div>
            <div className="auth-feature"><span><ShieldCheck size={16} /></span>Secure accounts and role-based access</div>
          </div>
        </div>
        <div className="auth-foot">© {new Date().getFullYear()} Quizly · Quiz & Exam Engine</div>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <h2>Welcome to Quizly</h2>
          <p className="auth-sub">The quiet, reliable place for your quizzes and exams.</p>
          <div className="auth-form">
            <Link to="/login" className="btn btn-primary btn-lg">Sign in <ArrowRight size={17} /></Link>
            <Link to="/register" className="btn btn-secondary btn-lg">Create an account</Link>
          </div>
          <div className="demo-hint"><strong>Trying it out?</strong> Use the demo credentials shown on the sign-in page. Authentication is always required.</div>
        </div>
      </main>
    </div>
  );
}
