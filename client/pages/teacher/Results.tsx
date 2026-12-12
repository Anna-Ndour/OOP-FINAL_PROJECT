import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart3, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Card, EmptyState, Spinner, StatCard } from '../../components/ui';
import type { Quiz, QuizResult } from '../../types';

export function Results() {
  const { quizId } = useParams();
  const { data: quizzesData, loading: quizzesLoading } = useApi<{ quizzes: Quiz[] }>('/teacher/quizzes');
  const [selected, setSelected] = useState<string | null>(quizId ?? null);
  const { data, loading, error } = useApi<{ result: QuizResult }>(selected ? `/teacher/results/${selected}` : null);

  return (
    <DashboardLayout title="Results & performance" subtitle="Real scores computed from submitted work.">
      <PageHead title="Quiz performance" description="Choose a quiz to inspect its results and question-level averages." />
      {quizzesLoading && <Spinner label="Loading quizzes…" />}
      {quizzesData && quizzesData.quizzes.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {quizzesData.quizzes.map((quiz) => (
            <button key={quiz.id} className={`btn btn-sm ${selected === quiz.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setSelected(quiz.id)}>{quiz.title}</button>
          ))}
        </div>
      )}
      {!selected && quizzesData?.quizzes.length === 0 && <Card><EmptyState icon={<BarChart3 size={26} />} title="No quizzes yet" description="Create and publish a quiz to collect results." /></Card>}
      {loading && <Spinner label="Loading results…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && (
        <>
          <div className="stat-grid">
            <StatCard icon={<Users size={19} />} label="Submissions" value={data.result.submissions} />
            <StatCard icon={<TrendingUp size={19} />} label="Average score" value={data.result.average} sub={`out of ${data.result.totalPoints}`} tone="success" />
            <StatCard icon={<CheckCircle2 size={19} />} label="Pass rate" value={`${data.result.passRate}%`} sub={`Pass mark: ${data.result.passMark}`} tone="brand" />
            <StatCard icon={<BarChart3 size={19} />} label="Questions" value={data.result.perQuestion.length} tone="neutral" />
          </div>
          <Card>
            <div className="card-head"><h2>{data.result.quiz.title}</h2><Badge tone={data.result.quiz.published ? 'success' : 'warning'}>{data.result.quiz.published ? 'Published' : 'Draft'}</Badge></div>
            <table className="table">
              <thead><tr><th>Question</th><th>Type</th><th>Points</th><th>Average</th><th>Graded responses</th></tr></thead>
              <tbody>
                {data.result.perQuestion.map((question) => (
                  <tr key={question.id}>
                    <td><span className="strong">{question.prompt}</span></td>
                    <td><Badge tone={question.format === 'MCQ' ? 'brand' : 'warning'}>{question.format}</Badge></td>
                    <td>{question.points}</td>
                    <td>{question.average === null ? '—' : `${question.average} / ${question.points}`}</td>
                    <td>{question.gradedCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </DashboardLayout>
  );
}
