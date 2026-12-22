import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await register(form);
      navigate(state?.from?.pathname ?? '/', { replace: true, state: state?.from?.state });
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <div className="container page auth">
      <form className="panel" onSubmit={handleSubmit}>
        <h1>Create an account</h1>
        <label>
          Name
          <input name="name" value={form.name} onChange={update} required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={update} required />
        </label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={update} minLength={8} required />
          <span className="muted small">At least 8 characters</span>
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary full" disabled={sending}>
          {sending ? 'Creating...' : 'Create my account'}
        </button>
        <p className="muted small center-text">
          Already have an account? <Link to="/login" state={state}>Log in</Link>
        </p>
      </form>
    </div>
  );
}
