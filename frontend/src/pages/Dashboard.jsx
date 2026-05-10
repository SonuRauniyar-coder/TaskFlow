import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { HiOutlineFolder, HiOutlineClipboardList, HiOutlineClock, HiOutlineCheckCircle, HiOutlineExclamation, HiOutlineUsers } from 'react-icons/hi';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <>
      <div className="header">
        <h1>Dashboard</h1>
        <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Welcome back, {user?.name?.split(' ')[0]}!
        </span>
      </div>

      <div className="page-content">
        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><HiOutlineFolder /></div>
            <div className="stat-value">{stats?.totalProjects || 0}</div>
            <div className="stat-label">Total Projects</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple"><HiOutlineClipboardList /></div>
            <div className="stat-value">{stats?.totalTasks || 0}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><HiOutlineClock /></div>
            <div className="stat-value">{stats?.statusCounts?.['in-progress'] || 0}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><HiOutlineCheckCircle /></div>
            <div className="stat-value">{stats?.statusCounts?.done || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red"><HiOutlineExclamation /></div>
            <div className="stat-value">{stats?.overdueCount || 0}</div>
            <div className="stat-label">Overdue</div>
          </div>
          {isAdmin && (
            <div className="stat-card">
              <div className="stat-icon blue"><HiOutlineUsers /></div>
              <div className="stat-value">{stats?.totalMembers || 0}</div>
              <div className="stat-label">Team Members</div>
            </div>
          )}
        </div>

        {/* Priority Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Task Status</h3>
            {['todo', 'in-progress', 'done'].map((status) => {
              const count = stats?.statusCounts?.[status] || 0;
              const total = stats?.totalTasks || 1;
              const pct = Math.round((count / total) * 100) || 0;
              const colors = { todo: 'var(--info)', 'in-progress': 'var(--warning)', done: 'var(--success)' };
              const labels = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };
              return (
                <div key={status} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{labels[status]}</span>
                    <span style={{ color: colors[status], fontWeight: 600 }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: colors[status], borderRadius: '3px', transition: 'width 0.5s ease' }}></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Priority Distribution</h3>
            {['high', 'medium', 'low'].map((pri) => {
              const count = stats?.priorityCounts?.[pri] || 0;
              const total = stats?.totalTasks || 1;
              const pct = Math.round((count / total) * 100) || 0;
              const colors = { high: 'var(--danger)', medium: 'var(--warning)', low: 'var(--success)' };
              return (
                <div key={pri} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{pri}</span>
                    <span style={{ color: colors[pri], fontWeight: 600 }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: colors[pri], borderRadius: '3px', transition: 'width 0.5s ease' }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Overdue Tasks */}
        {stats?.overdueTasks?.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <div className="section-header">
              <h2>⚠️ Overdue Tasks</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assignee</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.overdueTasks.map((task) => (
                  <tr key={task._id}>
                    <td className="task-title">{task.title}</td>
                    <td>{task.project?.name || '—'}</td>
                    <td>{task.assignee?.name || 'Unassigned'}</td>
                    <td className="overdue">{formatDate(task.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Recent Tasks */}
        {stats?.recentTasks?.length > 0 && (
          <div>
            <div className="section-header">
              <h2>Recent Activity</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Assignee</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTasks.map((task) => (
                  <tr key={task._id}>
                    <td className="task-title">{task.title}</td>
                    <td>{task.project?.name || '—'}</td>
                    <td><span className={`badge ${task.status}`}>{task.status}</span></td>
                    <td>{task.assignee?.name || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
