import { useNavigate } from 'react-router-dom';
import { BarChart3, BookOpenCheck, CalendarDays, Clock3, FileEdit, Plus, Rocket, Sparkles } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner, useToast } from '../../components/ui';
import { api } from '../../api';
import { formatDate } from '../../utils';
import type { Quiz } from '../../types';

export function Quizzes() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const { data, loading, error, reload } = useApi<{ quizzes: Quiz[] }>('/teacher/quizzes');

  const publish = async (quiz: Quiz) => {
    try {
      await api.post(`/teacher/quizzes/${quiz.id}/publish`);
      notify('Quiz published. Students can now see it.');
      reload();
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Publication refused.', 'danger'); }
  };

  return (
    <DashboardLayout title="My quizzes" subtitle="Create, refine and publish your assessments."
      actions={<Button icon={<Plus size={16} />} onClick={() => navigate('/teacher/quizzes/new')}>New quiz</Button>}>
      <PageHead title="Your quiz library" description="Drafts stay private until you publish them." />
      {loading && <Spinner label="Loading quizzes…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && data.quizzes.length === 0 && (
        <Card><EmptyState icon={<BookOpenCheck size={26} />} title="No quizzes yet"
          description="Create your first assessment, add questions, then publish it for students."
          action={<Button icon={<Plus size={16} />} onClick={() => navigate('/teacher/quizzes/new')}>Create a quiz</Button>} /></Card>
      )}
      {data && data.quizzes.length > 0 && (
        <div className="quiz-grid">
          {data.quizzes.map((quiz) => (
            <Card className="quiz-card" key={quiz.id}>
              <div className="quiz-card-top">
                <h3>{quiz.title}</h3>
                <Badge tone={quiz.published ? 'success' : 'warning'} dot>{quiz.published ? 'Published' : 'Draft'}</Badge>
              </div>
              <p>{quiz.description || 'No description yet.'}</p>
              <div className="quiz-meta">
                <span><BookOpenCheck size={13} />{quiz.questionCount} questions</span>
                <span><Sparkles size={13} />{quiz.totalPoints} pts</span>
                <span><CalendarDays size={13} />{formatDate(quiz.deadline)}</span>
                {quiz.timeLimitMinutes && <span><Clock3 size={13} />{quiz.timeLimitMinutes} min</span>}
              </div>
              <div className="quiz-card-foot">
                <Button size="sm" variant="secondary" icon={<FileEdit size={14} />} onClick={() => navigate(`/teacher/quizzes/${quiz.id}`)}>Edit</Button>
                {!quiz.published && <Button size="sm" variant="primary" icon={<Rocket size={14} />} onClick={() => publish(quiz)}>Publish</Button>}
                <Button size="sm" variant="ghost" icon={<BarChart3 size={14} />} onClick={() => navigate(`/teacher/results/${quiz.id}`)}>Results</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
