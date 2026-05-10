import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Modal from '../components/Modal';
import { HiPlus } from 'react-icons/hi';

export default function Projects() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const fetchProjects = () => {
    api.get('/projects')
      .then((res) => setProjects(res.data.projects))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/projects', form);
      setShowModal(false);
      setForm({ name: '', description: '' });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project.');
    }
  };

  const getProgress = (tc) => {
    if (!tc || tc.total === 0) return 0;
    return Math.round((tc.done / tc.total) * 100);
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <>
      <div className="header">
        <h1>Projects</h1>
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <HiPlus /> New Project
          </button>
        )}
      </div>

      <div className="page-content">
        {projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <h3>No projects yet</h3>
            <p>{isAdmin ? 'Create your first project to get started.' : 'You haven\'t been added to any projects yet.'}</p>
            {isAdmin && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                <HiPlus /> Create Project
              </button>
            )}
          </div>
        ) : (
          <div className="cards-grid">
            {projects.map((project) => (
              <div key={project._id} className="project-card" onClick={() => navigate(`/projects/${project._id}`)}>
                <div className="card-header">
                  <h3>{project.name}</h3>
                  <span className={`badge ${project.status}`}>{project.status}</span>
                </div>
                <p className="card-desc">{project.description || 'No description'}</p>
                <div className="card-meta">
                  <div className="members-row">
                    {[project.owner, ...(project.members || [])].slice(0, 4).map((m, i) => (
                      <div key={i} className="member-avatar" title={m?.name}>
                        {m?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                    ))}
                    {(1 + (project.members?.length || 0)) > 4 && (
                      <div className="member-avatar">+{1 + project.members.length - 4}</div>
                    )}
                  </div>
                  <span>{project.taskCounts?.total || 0} tasks</span>
                </div>
                <div className="progress-bar">
                  <div className="fill" style={{ width: `${getProgress(project.taskCounts)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Project">
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label>Project Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Website Redesign" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Project</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
