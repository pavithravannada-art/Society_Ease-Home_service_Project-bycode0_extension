import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { errorMessage } from '../utils/errors.js';

const categories = ['Plumbing', 'Electrical', 'Carpentry', 'Cleaning', 'Pest Control', 'Appliance Repair'];
const initialForm = { category: categories[0], title: '', description: '', priority: 'Medium', preferredDate: '' };

export default function ServicesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [assignments, setAssignments] = useState({});

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/services', {
        params: { status: statusFilter || undefined, search: search || undefined },
      });
      setItems(data.items);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => { loadItems(); }, [loadItems]);

  useEffect(() => {
    if (user.role === 'admin') {
      api.get('/users/staff')
        .then(({ data }) => setStaff(data.items))
        .catch((requestError) => setError(errorMessage(requestError)));
    }
  }, [user.role]);

  async function createRequest(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/services', {
        ...form,
        preferredDate: form.preferredDate ? `${form.preferredDate}T09:00:00.000Z` : undefined,
      });
      setCreating(false);
      setForm(initialForm);
      await loadItems();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(item, nextStatus) {
    setError('');
    try {
      await api.patch(`/services/${item._id}/status`, { status: nextStatus });
      await loadItems();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  async function assignStaff(item) {
    const assignedTo = assignments[item._id];
    if (!assignedTo) return;
    setError('');
    try {
      await api.patch(`/services/${item._id}/assign`, { assignedTo });
      await loadItems();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  return (
    <div>
      <section className="page-heading heading-with-action">
        <div><span className="eyebrow">HOME SERVICES</span><h1>Service requests</h1><p>Track maintenance and home service work in your society.</p></div>
        {user.role === 'resident' && <button className="button button-primary" onClick={() => setCreating(true)}>＋ New request</button>}
      </section>
      <section className="content-card">
        <div className="toolbar">
          <label className="search-field"><span>⌕</span><input aria-label="Search service requests" placeholder="Search requests…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        {loading ? <Loader label="Loading requests" /> : items.length ? (
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th>Request</th><th>Resident</th><th>Priority</th><th>Due</th><th>Status</th>{user.role !== 'resident' && <th>Action</th>}</tr></thead>
            <tbody>{items.map((item) => <tr key={item._id}>
              <td><strong>{item.title}</strong><small>{item.requestCode} · {item.category}</small></td>
              <td>{item.resident?.name || `${item.block} · ${item.flatNumber}`}<small>{item.block} · {item.flatNumber}</small></td>
              <td><StatusBadge value={item.priority} /></td>
              <td>{new Date(item.dueAt).toLocaleDateString()}</td>
              <td><StatusBadge value={item.status} /></td>
              {user.role !== 'resident' && <td>
                {user.role === 'admin' && !['Closed', 'Cancelled'].includes(item.status) ? <div className="table-actions"><select aria-label={`Assign ${item.requestCode}`} value={assignments[item._id] || item.assignedTo?._id || ''} onChange={(event) => setAssignments({ ...assignments, [item._id]: event.target.value })}><option value="">Assign staff</option>{staff.map((person) => <option key={person._id} value={person._id}>{person.name} · {person.specialization || 'Staff'}</option>)}</select><button className="button button-small button-soft" onClick={() => assignStaff(item)}>Assign</button></div>
                  : user.role === 'staff' && ['Assigned', 'In Progress'].includes(item.status) ? <select aria-label={`Update ${item.requestCode}`} value="" onChange={(event) => updateStatus(item, event.target.value)}><option value="" disabled>Update status</option>{(item.status === 'Assigned' ? ['In Progress'] : ['Resolved']).map((value) => <option key={value}>{value}</option>)}</select> : '—'}
              </td>}
            </tr>)}</tbody>
          </table></div>
        ) : <EmptyState title="No requests found" description={user.role === 'resident' ? 'Raise your first home service request to get started.' : 'Try changing your filters.'} />}
      </section>
      {creating && <Modal title="Create a service request" onClose={() => setCreating(false)}>
        <form className="form-stack" onSubmit={createRequest}>
          <label>Service category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Title<input maxLength="120" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="What needs attention?" /></label>
          <label>Description<textarea required rows="4" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <div className="form-row">
            <label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{['Low', 'Medium', 'High', 'Urgent'].map((priority) => <option key={priority}>{priority}</option>)}</select></label>
            <label>Preferred date<input type="date" value={form.preferredDate} onChange={(event) => setForm({ ...form, preferredDate: event.target.value })} /></label>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary full-width" disabled={submitting}>{submitting ? 'Sending request…' : 'Submit request'}</button>
        </form>
      </Modal>}
    </div>
  );
}
