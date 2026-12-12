import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck, ClipboardList, GraduationCap, Inbox, LayoutDashboard, LogOut, Presentation, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';
import { initials } from '../utils';
import type { Role } from '../types';

const navigation: Record<Role, Array<{ to: string; label: string; icon: typeof LayoutDashboard; end?: boolean }>> = {
  Teacher: [
    { to: '/teacher', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/teacher/quizzes', label: 'My quizzes', icon: BookOpenCheck },
    { to: '/teacher/attempts', label: 'Submissions', icon: Inbox },
  ],
  Student: [
    { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/student/quizzes', label: 'Available quizzes', icon: BookOpenCheck },
    { to: '/student/attempts', label: 'My attempts', icon: ClipboardList },
  ],
};

export function DashboardLayout({ title, subtitle, actions, children }: {
  title: string; subtitle?: string; actions?: ReactNode; children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user!.role;

  const signOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Sparkles size={19} /></span>Quizly</div>
        <div className="nav-group">Workspace</div>
        {navigation[role].map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <item.icon size={18} />{item.label}
          </NavLink>
        ))}
        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{initials(user!.name)}</div>
            <div><strong>{user!.name}</strong><small>{role === 'Teacher' ? 'Teacher workspace' : 'Student workspace'}</small></div>
          </div>
          <Button variant="ghost" size="sm" icon={<LogOut size={16} />} onClick={signOut} className="sidebar-logout">Sign out</Button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
          <div className="topbar-actions">
            <span className="badge badge-brand"><GraduationCap size={14} />{role}</span>
            {actions}
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export function PageHead({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <div className="page-head"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions}</div>;
}

export function EmptyGuardIcon() { return <Presentation size={26} />; }
