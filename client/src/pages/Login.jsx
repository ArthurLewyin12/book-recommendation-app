import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await login(form);
      navigate(state?.from?.pathname ?? '/', { replace: true, state: state?.from?.state });
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <div className="container page auth">
      <form className="panel" onSubmit={handleSubmit}>
        <h1>Log in</h1>
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary full" disabled={sending}>
          {sending ? 'Logging in...' : 'Log in'}
        </button>
        <p className="muted small center-text">
          No account yet? <Link to="/register" state={state}>Create one</Link>
        </p>
      </form>
    </div>
  );
}
