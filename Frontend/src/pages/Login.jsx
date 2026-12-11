import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/rooms');
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Invalid username or password'
          : err.response?.data?.message || 'Server error. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth">
      <h2>Login</h2>
      {location.state?.message && <p className="success">{location.state.message}</p>}
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading && <span className="spinner" />}
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{ marginTop: 16, marginBottom: 0 }}>
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
