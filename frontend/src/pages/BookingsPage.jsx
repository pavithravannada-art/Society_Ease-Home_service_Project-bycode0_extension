import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import SlotPicker from '../components/SlotPicker.jsx';
import ElectronicsProductImage from '../components/ElectronicsProductImage.jsx';
import { errorMessage } from '../utils/errors.js';

function todayString() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const initialForm = {
  bookingDate: todayString(),
  timeSlot: '',
  needsServiceLift: true,
  vendorOrMoverName: '',
  contactPhone: '',
  vehicleNumber: '',
  itemType: 'AC',
  brandModel: '',
  requiresInstallation: true,
  quantity: 1,
  moveType: 'Move-In',
  otherAddress: '',
  estimatedBoxes: 1,
  heavyItems: '',
};
const electronicsTypes = ['AC', 'TV', 'Fridge', 'Washing Machine', 'RO Purifier', 'Furniture', 'Other'];

export default function BookingsPage() {
  const { user } = useAuth();
  const [type, setType] = useState('ELECTRONICS');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [slots, setSlots] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/bookings', { params: { type } });
      setItems(data.items);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  useEffect(() => {
    if (!creating || user.role !== 'resident') return;
    setAvailabilityLoading(true);
    api.get('/bookings/availability', { params: { type, date: form.bookingDate } })
      .then(({ data }) => setSlots(data.slots))
      .catch((requestError) => setError(errorMessage(requestError)))
      .finally(() => setAvailabilityLoading(false));
  }, [creating, form.bookingDate, type, user.role]);

  const activeItems = useMemo(() => items.filter((item) => item.bookingType === type), [items, type]);

  function openCreate(nextType) {
    setType(nextType);
    setForm({ ...initialForm, bookingDate: todayString() });
    setCreating(true);
  }

  async function submitBooking(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    const common = {
      bookingType: type,
      bookingDate: form.bookingDate,
      timeSlot: form.timeSlot,
      needsServiceLift: form.needsServiceLift,
      vendorOrMoverName: form.vendorOrMoverName,
      contactPhone: form.contactPhone,
      vehicleNumber: form.vehicleNumber || undefined,
    };
    const payload = type === 'ELECTRONICS'
      ? {
        ...common,
        electronicsDetails: {
          itemType: form.itemType,
          brandModel: form.brandModel || undefined,
          requiresInstallation: form.requiresInstallation,
          quantity: Number(form.quantity),
        },
      }
      : {
        ...common,
        shiftingDetails: {
          moveType: form.moveType,
          otherAddress: form.otherAddress || undefined,
          estimatedBoxes: Number(form.estimatedBoxes),
          heavyItems: form.heavyItems.split(',').map((item) => item.trim()).filter(Boolean),
        },
      };

    try {
      await api.post('/bookings', payload);
      setCreating(false);
      setForm(initialForm);
      await loadBookings();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <section className="page-heading heading-with-action">
        <div><span className="eyebrow">SOCIETY SCHEDULING</span><h1>Bookings</h1><p>Coordinate deliveries, installations, and apartment moves.</p></div>
        {user.role === 'resident' && <div className="heading-actions"><button className="button button-primary" onClick={() => openCreate('ELECTRONICS')}>＋ Book delivery</button><button className="button button-soft" onClick={() => openCreate('SHIFTING')}>＋ Plan a move</button></div>}
      </section>
      <section className="content-card">
        <div className="tab-row" role="tablist">
          <button role="tab" aria-selected={type === 'ELECTRONICS'} className={type === 'ELECTRONICS' ? 'tab active' : 'tab'} onClick={() => setType('ELECTRONICS')}>Electronics delivery</button>
          <button role="tab" aria-selected={type === 'SHIFTING'} className={type === 'SHIFTING' ? 'tab active' : 'tab'} onClick={() => setType('SHIFTING')}>Apartment shifting</button>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        {loading ? <Loader label="Loading bookings" /> : activeItems.length ? <div className="table-scroll"><table className="data-table">
          <thead><tr><th>Booking</th><th>Resident</th><th>Date and slot</th><th>Status</th><th>Gate pass</th><th /></tr></thead>
          <tbody>{activeItems.map((item) => <tr key={item._id}>
            <td><strong>{item.vendorOrMoverName}</strong><small>{item.bookingCode} · {item.bookingType === 'ELECTRONICS' ? item.electronicsDetails?.itemType : item.shiftingDetails?.moveType}</small></td>
            <td>{item.resident?.name || `${item.block} ${item.flatNumber}`}<small>{item.block} · {item.flatNumber}</small></td>
            <td>{new Date(`${item.bookingDate}T00:00:00`).toLocaleDateString()}<small>{item.timeSlot}</small></td>
            <td><StatusBadge value={item.status} /></td>
            <td>{item.gatePassCode ? <span className="pass-code">{item.gatePassCode}</span> : '—'}</td>
            <td><Link className="text-link" to={`/bookings/${item._id}`}>Details →</Link></td>
          </tr>)}</tbody>
        </table></div> : <EmptyState title={`No ${type === 'ELECTRONICS' ? 'delivery' : 'shifting'} bookings`} description={user.role === 'resident' ? 'Create a booking to reserve a society slot.' : 'Resident bookings will appear here for review.'} />}
      </section>

      {creating && <Modal title={type === 'ELECTRONICS' ? 'Schedule a delivery' : 'Plan an apartment move'} onClose={() => setCreating(false)}>
        <form className="form-stack" onSubmit={submitBooking}>
          <div className="form-row">
            <label>Preferred date<input type="date" min={todayString()} required value={form.bookingDate} onChange={(event) => setForm({ ...form, bookingDate: event.target.value, timeSlot: '' })} /></label>
            <label>Vendor / mover name<input required maxLength="120" value={form.vendorOrMoverName} onChange={(event) => setForm({ ...form, vendorOrMoverName: event.target.value })} /></label>
          </div>
          <label>Contact phone<input type="tel" required value={form.contactPhone} onChange={(event) => setForm({ ...form, contactPhone: event.target.value })} /></label>
          <label>Vehicle number <span className="optional">(optional)</span><input value={form.vehicleNumber} onChange={(event) => setForm({ ...form, vehicleNumber: event.target.value })} /></label>
          {type === 'ELECTRONICS' ? <>
            <div className="product-picker">
              <div className="product-picker-heading"><strong>Choose your item</strong><small>Select a delivery or installation</small></div>
              <div className="product-grid" role="radiogroup" aria-label="Choose an electronics item">
                {electronicsTypes.map((value) => (
                  <button
                    className={`product-card ${form.itemType === value ? 'selected' : ''}`}
                    type="button"
                    role="radio"
                    aria-checked={form.itemType === value}
                    key={value}
                    onClick={() => setForm({ ...form, itemType: value })}
                  >
                    <ElectronicsProductImage type={value} />
                    <span className="product-card-name">{value}</span>
                    <span className="product-card-action">{form.itemType === value ? 'Selected ✓' : 'Choose item'}</span>
                  </button>
                ))}
              </div>
            </div>
            <label>Brand / model<input value={form.brandModel} onChange={(event) => setForm({ ...form, brandModel: event.target.value })} placeholder="e.g. brand or model name" /></label>
            <div className="form-row">
              <label>Quantity<input type="number" min="1" max="20" required value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} /></label>
              <label className="checkbox-label"><input type="checkbox" checked={form.requiresInstallation} onChange={(event) => setForm({ ...form, requiresInstallation: event.target.checked })} /> Installation required</label>
            </div>
          </> : <>
            <div className="form-row">
              <label>Move type<select value={form.moveType} onChange={(event) => setForm({ ...form, moveType: event.target.value })}><option>Move-In</option><option>Move-Out</option></select></label>
              <label>Estimated boxes<input type="number" min="1" max="1000" required value={form.estimatedBoxes} onChange={(event) => setForm({ ...form, estimatedBoxes: event.target.value })} /></label>
            </div>
            <label>Other address <span className="optional">(for move-in)</span><input value={form.otherAddress} onChange={(event) => setForm({ ...form, otherAddress: event.target.value })} /></label>
            <label>Heavy items <span className="optional">(comma-separated)</span><input value={form.heavyItems} onChange={(event) => setForm({ ...form, heavyItems: event.target.value })} placeholder="Sofa, refrigerator…" /></label>
          </>}
          <label className="checkbox-label"><input type="checkbox" checked={form.needsServiceLift} onChange={(event) => setForm({ ...form, needsServiceLift: event.target.checked })} /> I need the service lift</label>
          <div className="slot-label"><strong>Available time slots</strong><small>Capacity is limited to prevent lift and loading-bay congestion.</small></div>
          {availabilityLoading ? <Loader label="Checking availability" /> : <SlotPicker slots={slots} value={form.timeSlot} onChange={(timeSlot) => setForm({ ...form, timeSlot })} />}
          {!slots.length && !availabilityLoading && <p className="inline-hint">No slots available for this date.</p>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary full-width" disabled={submitting || !form.timeSlot}>{submitting ? 'Submitting…' : 'Request this slot'}</button>
        </form>
      </Modal>}
    </div>
  );
}
