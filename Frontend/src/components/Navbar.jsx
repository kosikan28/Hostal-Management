import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
        <strong>🏨 Hostel Room Management</strong>
      </Link>
      <div>
        {user ? (
          <>
            <span className="badge">👤 {user.username} · {user.role}</span>
            <button className="secondary" onClick={handleLogout}>🚪 Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"><button>Login</button></Link>
            <Link to="/register"><button className="secondary">Register</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
