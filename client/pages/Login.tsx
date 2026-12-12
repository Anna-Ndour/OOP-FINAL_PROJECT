import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, ClipboardCheck, LockKeyhole, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../api';
import { Button, Field, Input } from '../components/ui';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(''); setFields({}); setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'Teacher' ? '/teacher' : '/student', { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) { setError(caught.message); setFields(caught.fields); }
      else setError('Unable to sign in right now. Please try again.');
    } finally { setLoading(false); }
  };

  const fillDemo = (role: 'teacher' | 'student') => {
    setEmail(role === 'teacher' ? 'teacher@quizly.demo' : 'student@quizly.demo');
    setPassword(role === 'teacher' ? 'Teacher@123' : 'Student@123');
    setError('');
  };

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="brand"><span className="brand-mark"><Sparkles size={19} /></span>Quizly</div>
        <div className="auth-pitch">
          <h1>Good to see you again.</h1>
          <p>Pick up where you left off — your quizzes, submissions and results are right where you need them.</p>
          <div className="auth-features">
            <div className="auth-feature"><span><BookOpenCheck size={16} /></span>Manage every quiz from one place</div>
            <div className="auth-feature"><span><ClipboardCheck size={16} /></span>Grade with clarity and confidence</div>
          </div>
        </div>
        <div className="auth-foot">© {new Date().getFullYear()} Quizly · Quiz & Exam Engine</div>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <h2>Sign in</h2>
          <p className="auth-sub">Enter your credentials to continue to your workspace.</p>
          <form className="auth-form" onSubmit={submit} noValidate>
            {error && <div className="auth-alert error">{error}</div>}
            <Field label="Email address" error={fields.email}>
              <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.edu" autoComplete="email" required />
            </Field>
            <Field label="Password" error={fields.password}>
              <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" autoComplete="current-password" required />
            </Field>
            <Button type="submit" size="lg" loading={loading} icon={<ArrowRight size={17} />}>Sign in</Button>
          </form>
          <p className="auth-alt">New here? <Link to="/register">Create an account</Link></p>
          <div className="demo-hint">
            <strong>Demo accounts</strong> · <button onClick={() => fillDemo('teacher')}>Teacher</button> / <button onClick={() => fillDemo('student')}>Student</button>
            <br />teacher@quizly.demo · Teacher@123<br />student@quizly.demo · Student@123
          </div>
          <div style={{ marginTop: 18, color: '#98a2b3', fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 6 }}>
            <LockKeyhole size={13} /><Mail size={13} /> Passwords are hashed; sessions are cookie-based.
          </div>
        </div>
      </main>
    </div>
  );
}
