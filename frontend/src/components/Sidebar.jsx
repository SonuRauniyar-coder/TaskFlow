import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineViewGrid, HiOutlineFolder, HiOutlineClipboardList, HiOutlineUsers, HiOutlineLogout } from 'react-icons/hi';

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-brand">
        <div className="logo">TF</div>
        <h2>TaskFlow</h2>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">Menu</div>
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="icon"><HiOutlineViewGrid /></span>
          Dashboard
        </NavLink>
        <NavLink to="/projects" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="icon"><HiOutlineFolder /></span>
          Projects
        </NavLink>
        <NavLink to="/tasks" className={({ isActive }) => isActive ? 'active' : ''}>
          <span className="icon"><HiOutlineClipboardList /></span>
          Tasks
        </NavLink>

        {isAdmin && (
          <>
            <div className="nav-section">Admin</div>
            <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon"><HiOutlineUsers /></span>
              Manage Users
            </NavLink>
          </>
        )}

        <div className="nav-section">Account</div>
        <button onClick={logout}>
          <span className="icon"><HiOutlineLogout /></span>
          Logout
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
