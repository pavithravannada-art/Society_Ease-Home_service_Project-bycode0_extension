import { useState } from 'react';
import api from '../api/axios.js';
import { errorMessage } from '../utils/errors.js';

export default function GateVerifyPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  async function verify(event) {
    event.preventDefault();
    setChecking(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/bookings/verify-pass/${code}`);
      setResult(data);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setChecking(false);
    }
  }

  return (
    <div>
      <section className="page-heading"><span className="eyebrow">GATE DESK</span><h1>Verify a gate pass</h1><p>Confirm an approved delivery or move before granting access.</p></section>
      <section className="verify-panel">
        <div className="verify-icon">⌕</div>
        <h2>Enter the six-digit pass code</h2>
        <p>Passes are issued by the society admin after approval.</p>
        <form className="verify-form" onSubmit={verify}>
          <input aria-label="Six-digit gate pass code" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" />
          <button className="button button-primary" disabled={checking || code.length !== 6}>{checking ? 'Checking…' : 'Verify pass'}</button>
        </form>
        {error && <div className="form-error" role="alert">{error}</div>}
        {result && <div className={`verify-result ${result.valid ? 'valid' : 'invalid'}`}>
          <strong>{result.valid ? 'Pass verified' : 'Invalid / Expired'}</strong>
          {result.valid && <div className="verify-details"><span>{result.booking.resident} · {result.booking.block}/{result.booking.flatNumber}</span><span>{result.booking.bookingType} · {result.booking.bookingDate} · {result.booking.timeSlot}</span><span>{result.booking.vendorOrMoverName} · {result.booking.bookingCode}</span></div>}
        </div>}
      </section>
    </div>
  );
}
