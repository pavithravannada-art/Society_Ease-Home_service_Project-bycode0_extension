import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../utils/errors.js';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark">S</span><strong>Society<span>Ease</span></strong></div>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Sign in to your society</h1>
        <p className="auth-intro">Manage requests, bookings, and community updates in one place.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>Email address<input type="email" autoComplete="email" required value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary full-width" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-foot">New to your society portal? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
