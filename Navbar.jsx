import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="navbar-logo">Tasks</span>
          <span className={`live-dot ${connected ? 'live-dot-on' : ''}`} title={connected ? 'Live updates connected' : 'Live updates offline'} />
        </div>
        {user && (
          <div className="navbar-user">
            <span className="navbar-username">Hi, {user.name.split(' ')[0]}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
