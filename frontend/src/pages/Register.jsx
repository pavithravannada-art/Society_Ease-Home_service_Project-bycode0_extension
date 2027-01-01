import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../utils/errors.js';

const initialValues = { name: '', email: '', phone: '', block: '', flatNumber: '', password: '' };

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signUp(values);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  function setField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark">S</span><strong>Society<span>Ease</span></strong></div>
        <span className="eyebrow">RESIDENT ACCOUNT</span>
        <h1>Join your community</h1>
        <p className="auth-intro">Create your resident account to raise requests and book society slots.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>Full name<input name="name" autoComplete="name" required maxLength="100" value={values.name} onChange={setField} /></label>
          <div className="form-row">
            <label>Email<input name="email" type="email" autoComplete="email" required value={values.email} onChange={setField} /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" required value={values.phone} onChange={setField} /></label>
          </div>
          <div className="form-row">
            <label>Block<input name="block" required value={values.block} onChange={setField} /></label>
            <label>Flat number<input name="flatNumber" required value={values.flatNumber} onChange={setField} /></label>
          </div>
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" required value={values.password} onChange={setField} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary full-width" disabled={submitting}>{submitting ? 'Creating account…' : 'Create resident account'}</button>
        </form>
        <p className="auth-foot">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
