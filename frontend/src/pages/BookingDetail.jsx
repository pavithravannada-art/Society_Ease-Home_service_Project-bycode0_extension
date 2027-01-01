import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import GatePassCard from '../components/GatePassCard.jsx';
import { errorMessage } from '../utils/errors.js';

const clearanceLabels = {
  duesCleared: 'Society dues cleared',
  noPendingComplaints: 'No pending complaints',
  liftSlotConfirmed: 'Service lift slot confirmed',
};

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setItem(data.item);
      setRemarks(data.item.adminRemarks || '');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadBooking(); }, [loadBooking]);

  async function review(decision) {
    setSaving(true);
    setError('');
    try {
      await api.patch(`/bookings/${id}/review`, { decision, adminRemarks: remarks });
      await loadBooking();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function setClearance(field, value) {
    setError('');
    try {
      const { data } = await api.patch(`/bookings/${id}/clearance`, { [field]: value });
      setItem(data.item);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  async function updateStatus(status) {
    setSaving(true);
    setError('');
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      await loadBooking();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader label="Loading booking details" />;
  if (!item) return <div><Link className="text-link" to="/bookings">← Back to bookings</Link><div className="form-error">{error || 'Booking not found.'}</div></div>;

  const clearance = item.shiftingDetails?.clearance || {};
  const isMoveOut = item.bookingType === 'SHIFTING' && item.shiftingDetails?.moveType === 'Move-Out';
  const clearanceComplete = Boolean(
    clearance.duesCleared && clearance.noPendingComplaints && clearance.liftSlotConfirmed
  );
  const isAdmin = user.role === 'admin';
  const isOwner = String(item.resident?._id) === String(user.id || user._id);
  const isTerminal = ['Completed', 'Rejected', 'Cancelled'].includes(item.status);

  return (
    <div>
      <div className="back-link-row"><Link className="text-link" to="/bookings">← Back to bookings</Link><StatusBadge value={item.status} /></div>
      <section className="page-heading"><span className="eyebrow">{item.bookingType === 'ELECTRONICS' ? 'DELIVERY BOOKING' : 'APARTMENT MOVE'}</span><h1>{item.bookingCode}</h1><p>{item.vendorOrMoverName} · {item.resident?.name}</p></section>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="detail-grid">
        <section className="content-card detail-card">
          <h2>Booking information</h2>
          <div className="detail-fields">
            <div><small>Resident / apartment</small><strong>{item.resident?.name} · {item.block} / {item.flatNumber}</strong></div>
            <div><small>Date and time</small><strong>{new Date(`${item.bookingDate}T00:00:00`).toLocaleDateString()} · {item.timeSlot}</strong></div>
            <div><small>Contact</small><strong>{item.contactPhone}</strong></div>
            <div><small>Vehicle</small><strong>{item.vehicleNumber || 'Not provided'}</strong></div>
            <div><small>Service lift</small><strong>{item.needsServiceLift ? 'Requested' : 'Not required'}</strong></div>
            {item.bookingType === 'ELECTRONICS' ? <>
              <div><small>Item</small><strong>{item.electronicsDetails?.itemType} · {item.electronicsDetails?.brandModel || 'Model not provided'}</strong></div>
              <div><small>Installation</small><strong>{item.electronicsDetails?.requiresInstallation ? 'Required' : 'Not required'}</strong></div>
            </> : <>
              <div><small>Move type</small><strong>{item.shiftingDetails?.moveType}</strong></div>
              <div><small>Estimated boxes</small><strong>{item.shiftingDetails?.estimatedBoxes}</strong></div>
              <div><small>Heavy items</small><strong>{item.shiftingDetails?.heavyItems?.join(', ') || 'None listed'}</strong></div>
            </>}
            {item.adminRemarks && <div className="detail-wide"><small>Admin remarks</small><strong>{item.adminRemarks}</strong></div>}
          </div>
        </section>
        {isMoveOut && <section className="content-card detail-card">
          <h2>Move-out clearance</h2>
          <p className="muted-copy">All checks must be complete before approval.</p>
          <div className="checklist">{Object.entries(clearanceLabels).map(([field, label]) => <label key={field} className="check-row"><input type="checkbox" checked={Boolean(clearance[field])} disabled={!isAdmin || item.status !== 'Pending'} onChange={(event) => setClearance(field, event.target.checked)} /><span>{label}</span><span className={clearance[field] ? 'check-state done' : 'check-state'}>{clearance[field] ? 'Complete' : 'Pending'}</span></label>)}</div>
        </section>}
        {item.gatePassCode && <div className="detail-wide"><GatePassCard code={item.gatePassCode} bookingCode={item.bookingCode} date={item.bookingDate} timeSlot={item.timeSlot} /></div>}
        {isAdmin && item.status === 'Pending' && <section className="content-card detail-card detail-wide">
          <h2>Review booking</h2>
          <label>Admin remarks<textarea rows="3" maxLength="2000" value={remarks} onChange={(event) => setRemarks(event.target.value)} placeholder="Add a note for the resident…" /></label>
          <div className="button-row"><button className="button button-danger" disabled={saving} onClick={() => review('Rejected')}>Reject booking</button><button className="button button-primary" disabled={saving || (isMoveOut && !clearanceComplete)} onClick={() => review('Approved')}>{saving ? 'Saving…' : 'Approve & issue gate pass'}</button></div>
        </section>}
        {(user.role === 'staff' || user.role === 'admin' || (isOwner && !isTerminal)) && !isTerminal && item.status !== 'Pending' && <section className="content-card detail-card detail-wide">
          <h2>Update booking status</h2>
          <div className="button-row">
            {item.status === 'Approved' && user.role !== 'resident' && <button className="button button-primary" disabled={saving} onClick={() => updateStatus('In Progress')}>Mark in progress</button>}
            {item.status === 'In Progress' && user.role !== 'resident' && <button className="button button-primary" disabled={saving} onClick={() => updateStatus('Completed')}>Mark completed</button>}
            {isOwner && <button className="button button-danger" disabled={saving} onClick={() => updateStatus('Cancelled')}>Cancel booking</button>}
          </div>
        </section>}
      </div>
    </div>
  );
}
