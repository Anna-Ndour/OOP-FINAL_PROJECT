import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CheckCircle2, ClipboardCheck, Clock3, FileEdit, TrendingUp, Users } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner, StatCard } from '../../components/ui';
import { formatDateTime, relativeTime } from '../../utils';
import type { TeacherOverview } from '../../types';

export function TeacherDashboard() {
  const navigate = useNavigate();
  const { data, loading, error } = useApi<TeacherOverview>('/teacher/overview');

  return (
    <DashboardLayout
      title="Teaching overview"
      subtitle="A clear view of your quizzes, submissions and results."
      actions={<Button icon={<FileEdit size={16} />} onClick={() => navigate('/teacher/quizzes/new')}>New quiz</Button>}
    >
      {loading && <Spinner label="Loading your workspace…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && (
        <>
          <div className="stat-grid">
            <StatCard icon={<BookOpenCheck size={19} />} label="Quizzes created" value={data.quizCount} sub={`${data.publishedCount} published`} />
            <StatCard icon={<FileEdit size={19} />} label="Drafts" value={data.draftCount} tone="neutral" sub="Still in progress" />
            <StatCard icon={<ClipboardCheck size={19} />} label="Submissions" value={data.submissionCount} tone="success" sub="Across all quizzes" />
            <StatCard icon={<Clock3 size={19} />} label="Awaiting grading" value={data.pendingCount} tone="warning" sub="Written answers" />
          </div>
          <div className="two-col">
            <div className="stack">
              <Card>
                <div className="card-head"><h2>Recent activity</h2><Badge tone="brand" dot>Live</Badge></div>
                {data.activity.length === 0 ? (
                  <EmptyState icon={<Users size={24} />} title="Nothing yet" description="Student activity will appear here as soon as someone starts a quiz." />
                ) : (
                  <div className="activity-list">
                    {data.activity.map((item) => (
                      <div className="activity-row" key={item.attemptId}>
                        <span className="activity-dot" />
                        <div><strong>{item.student}</strong> <span style={{ color: 'var(--muted)' }}>{item.submitted ? 'submitted' : 'started'} </span><strong>{item.quiz}</strong></div>
                        <small title={formatDateTime(item.at)}>{relativeTime(item.at)}</small>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
              <Card>
                <div className="card-head"><h2>Quiz performance</h2><span style={{ fontSize: 12, color: 'var(--muted)' }}>Average score across graded submissions</span></div>
                <div className="card-body">
                  {data.performance.length === 0 ? (
                    <EmptyState icon={<TrendingUp size={24} />} title="No quizzes yet" description="Create a quiz to start tracking performance." />
                  ) : data.performance.map((item) => (
                    <div key={item.id} style={{ marginBottom: 14 }}>
                      <div className="bar-row">
                        <span>{item.title} <Badge tone={item.published ? 'success' : 'neutral'}>{item.published ? 'Published' : 'Draft'}</Badge></span>
                        <small>{item.average === null ? 'Not graded yet' : `${item.average} / ${item.totalPoints}`}</small>
                      </div>
                      <div className="progress"><div className="progress-fill progress-brand" style={{ width: `${item.totalPoints ? ((item.average ?? 0) / item.totalPoints) * 100 : 0}%` }} /></div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            <Card>
              <div className="card-head"><h2>Quick actions</h2></div>
              <div className="card-body stack">
                <Button variant="secondary" icon={<BookOpenCheck size={16} />} onClick={() => navigate('/teacher/quizzes')}>Manage quizzes <ArrowRight size={15} /></Button>
                <Button variant="secondary" icon={<ClipboardCheck size={16} />} onClick={() => navigate('/teacher/attempts')}>Review submissions <ArrowRight size={15} /></Button>
                <div className="inline-note"><CheckCircle2 size={15} style={{ verticalAlign: '-3px', marginRight: 6 }} />All numbers on this page come from your saved data — nothing is simulated.</div>
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
