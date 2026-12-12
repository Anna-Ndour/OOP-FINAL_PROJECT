import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Presentation, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../api';
import { Button, Field, Input } from '../components/ui';
import type { Role } from '../types';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('Student');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', matricule: '' });
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(''); setFields({}); setLoading(true);
    try {
      const user = await register({
        role,
        name: form.name,
        email: form.email,
        password: form.password,
        ...(role === 'Teacher' ? { department: form.department } : { matricule: form.matricule }),
      });
      navigate(user.role === 'Teacher' ? '/teacher' : '/student', { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) { setError(caught.message); setFields(caught.fields); }
      else setError('Unable to create your account right now.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="brand"><span className="brand-mark"><Sparkles size={19} /></span>Quizly</div>
        <div className="auth-pitch">
          <h1>Your workspace starts here.</h1>
          <p>Choose how you will use Quizly. Teachers build and grade assessments; students take them and follow their results.</p>
          <div className="auth-features">
            <div className="auth-feature"><span><ShieldCheck size={16} /></span>Secure, hashed passwords</div>
            <div className="auth-feature"><span><GraduationCap size={16} /></span>Role-based access from day one</div>
          </div>
        </div>
        <div className="auth-foot">© {new Date().getFullYear()} Quizly · Quiz & Exam Engine</div>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <h2>Create your account</h2>
          <p className="auth-sub">Two roles, one calm experience.</p>
          <form className="auth-form" onSubmit={submit} noValidate>
            {error && <div className="auth-alert error">{error}</div>}
            <div className="role-picker">
              <button type="button" className={`role-option${role === 'Teacher' ? ' active' : ''}`} onClick={() => setRole('Teacher')}>
                <Presentation size={22} /><strong>Teacher</strong><small>Create, publish and grade</small>
              </button>
              <button type="button" className={`role-option${role === 'Student' ? ' active' : ''}`} onClick={() => setRole('Student')}>
                <GraduationCap size={22} /><strong>Student</strong><small>Take quizzes, see results</small>
              </button>
            </div>
            <Field label="Full name" error={fields.name} required>
              <Input value={form.name} onChange={(event) => set('name', event.target.value)} placeholder="Your full name" autoComplete="name" />
            </Field>
            <Field label="Email address" error={fields.email} required>
              <Input type="email" value={form.email} onChange={(event) => set('email', event.target.value)} placeholder="you@school.edu" autoComplete="email" />
            </Field>
            <Field label="Password" error={fields.password} hint="At least 8 characters" required>
              <Input type="password" value={form.password} onChange={(event) => set('password', event.target.value)} placeholder="Choose a password" autoComplete="new-password" />
            </Field>
            {role === 'Teacher' ? (
              <Field label="Department" error={fields.department} required>
                <Input value={form.department} onChange={(event) => set('department', event.target.value)} placeholder="e.g. Computer Science" />
              </Field>
            ) : (
              <Field label="Matricule" error={fields.matricule} required>
                <Input value={form.matricule} onChange={(event) => set('matricule', event.target.value)} placeholder="e.g. STU-2026-014" />
              </Field>
            )}
            <Button type="submit" size="lg" loading={loading} icon={<UserPlus size={17} />}>Create account</Button>
          </form>
          <p className="auth-alt">Already registered? <Link to="/login">Sign in</Link></p>
        </div>
      </main>
    </div>
  );
}
