import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Modal from '../components/Modal';
import { HiPlus, HiOutlineTrash, HiOutlinePencil, HiArrowLeft, HiOutlineUserAdd } from 'react-icons/hi';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' });
  const [memberUserId, setMemberUserId] = useState('');
  const [error, setError] = useState('');

  const fetchProject = () => {
    api.get(`/projects/${id}`)
      .then((res) => { setProject(res.data.project); setTasks(res.data.tasks); })
      .catch(() => navigate('/projects'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProject();
    if (isAdmin) {
      api.get('/users').then((res) => setUsers(res.data.users)).catch(() => {});
    }
  }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...taskForm, project: id };
      if (!payload.assignee) delete payload.assignee;
      if (!payload.dueDate) delete payload.dueDate;

      if (editTask) {
        await api.put(`/tasks/${editTask._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' });
      setEditTask(null);
      fetchProject();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed.');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/members`, { userId: memberUserId });
      setShowMemberModal(false);
      setMemberUserId('');
      fetchProject();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed.');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      fetchProject();
    } catch (err) {
      console.error(err);
    }
  };

  const openEditTask = (task) => {
    setEditTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignee: task.assignee?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    });
    setShowTaskModal(true);
  };

  const columns = [
    { key: 'todo', label: 'To Do', dot: 'todo' },
    { key: 'in-progress', label: 'In Progress', dot: 'in-progress' },
    { key: 'done', label: 'Done', dot: 'done' },
  ];

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!project) return null;

  const allMembers = [project.owner, ...(project.members || [])];
  const nonMembers = users.filter(u => !allMembers.some(m => m._id === u._id));

  return (
    <>
      <div className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/projects')}><HiArrowLeft /></button>
          <div>
            <h1>{project.name}</h1>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{project.description}</span>
          </div>
        </div>
        <div className="header-actions">
          {isAdmin && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowMemberModal(true)}><HiOutlineUserAdd /> Add Member</button>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setTaskForm({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' }); setShowTaskModal(true); }}>
                <HiPlus /> New Task
              </button>
            </>
          )}
          {!isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setTaskForm({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' }); setShowTaskModal(true); }}>
              <HiPlus /> New Task
            </button>
          )}
        </div>
      </div>

      <div className="page-content">
        {/* Members */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginRight: '8px' }}>Team:</span>
          {allMembers.map((m) => (
            <div key={m._id} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px 4px 4px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', fontSize: '13px' }}>
              <div className="member-avatar" style={{ width: '24px', height: '24px', fontSize: '9px', margin: 0, borderColor: 'var(--bg-card)' }}>{getInitials(m.name)}</div>
              {m.name}
              {m._id === project.owner._id && <span className="badge admin" style={{ padding: '1px 6px', fontSize: '10px' }}>Owner</span>}
              {isAdmin && m._id !== project.owner._id && (
                <button onClick={() => handleRemoveMember(m._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '14px', padding: '0 2px' }}>×</button>
              )}
            </div>
          ))}
        </div>

        {/* Kanban Board */}
        <div className="kanban-board">
          {columns.map((col) => {
            const colTasks = tasks.filter(t => t.status === col.key);
            return (
              <div key={col.key} className="kanban-column">
                <div className="kanban-column-header">
                  <div className={`dot ${col.dot}`}></div>
                  <h3>{col.label}</h3>
                  <span className="count">{colTasks.length}</span>
                </div>
                {colTasks.map((task) => (
                  <div key={task._id} className="kanban-task">
                    <div className="task-title">{task.title}</div>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span className={`badge ${task.priority}`} style={{ padding: '2px 8px', fontSize: '10px' }}>{task.priority}</span>
                      {task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done' && (
                        <span className="badge high" style={{ padding: '2px 8px', fontSize: '10px' }}>Overdue</span>
                      )}
                    </div>
                    <div className="task-meta">
                      <div className="task-assignee">
                        {task.assignee ? (
                          <><div className="mini-avatar">{getInitials(task.assignee.name)}</div>{task.assignee.name.split(' ')[0]}</>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                        )}
                      </div>
                      {task.dueDate && <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
                    </div>
                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '4px', marginTop: '10px', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                      {col.key !== 'todo' && (
                        <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }}
                          onClick={() => handleStatusChange(task._id, col.key === 'done' ? 'in-progress' : 'todo')}>
                          ← {col.key === 'done' ? 'In Progress' : 'To Do'}
                        </button>
                      )}
                      {col.key !== 'done' && (
                        <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }}
                          onClick={() => handleStatusChange(task._id, col.key === 'todo' ? 'in-progress' : 'done')}>
                          {col.key === 'todo' ? 'In Progress' : 'Done'} →
                        </button>
                      )}
                      {isAdmin && (
                        <>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px', marginLeft: 'auto' }} onClick={() => openEditTask(task)}><HiOutlinePencil /></button>
                          <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleDeleteTask(task._id)}><HiOutlineTrash /></button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>No tasks</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create/Edit Task Modal */}
      <Modal isOpen={showTaskModal} onClose={() => { setShowTaskModal(false); setEditTask(null); }} title={editTask ? 'Edit Task' : 'Create Task'}>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleCreateTask}>
          <div className="form-group">
            <label>Title</label>
            <input value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="Task title" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Details..." />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Priority</label>
              <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
            </div>
          </div>
          {isAdmin && (
            <div className="form-group">
              <label>Assign To</label>
              <select value={taskForm.assignee} onChange={(e) => setTaskForm({ ...taskForm, assignee: e.target.value })}>
                <option value="">Unassigned</option>
                {allMembers.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setShowTaskModal(false); setEditTask(null); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editTask ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Member">
        <form onSubmit={handleAddMember}>
          <div className="form-group">
            <label>Select User</label>
            <select value={memberUserId} onChange={(e) => setMemberUserId(e.target.value)} required>
              <option value="">Choose a user...</option>
              {nonMembers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowMemberModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Member</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
