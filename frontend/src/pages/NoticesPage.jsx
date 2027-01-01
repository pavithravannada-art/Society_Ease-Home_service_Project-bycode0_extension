import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import { errorMessage } from '../utils/errors.js';

const initialNotice = { title: '', body: '', category: 'General', targetBlock: 'ALL', pinned: false };

export default function NoticesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(initialNotice);
  const [saving, setSaving] = useState(false);

  const loadNotices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/notices');
      setItems(data.items);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadNotices(); }, [loadNotices]);

  async function createNotice(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/notices', form);
      setForm(initialNotice);
      setCreating(false);
      await loadNotices();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotice(id) {
    if (!window.confirm('Delete this notice for everyone?')) return;
    setError('');
    try {
      await api.delete(`/notices/${id}`);
      await loadNotices();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  return (
    <div>
      <section className="page-heading heading-with-action">
        <div><span className="eyebrow">COMMUNITY BOARD</span><h1>Society notices</h1><p>Announcements and important community updates.</p></div>
        {user.role === 'admin' && <button className="button button-primary" onClick={() => setCreating(true)}>＋ Post notice</button>}
      </section>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading ? <Loader label="Loading notices" /> : items.length ? <div className="notice-grid">{items.map((notice) => <article className={`notice-card ${notice.pinned ? 'pinned' : ''}`} key={notice._id}>
        <div className="notice-card-top"><span className="notice-category">{notice.category}</span>{notice.pinned && <span className="notice-pin">PINNED</span>}</div>
        <h2>{notice.title}</h2><p>{notice.body}</p>
        <footer><span>{notice.targetBlock === 'ALL' ? 'All blocks' : `Block ${notice.targetBlock}`} · {new Date(notice.createdAt).toLocaleDateString()}</span>{user.role === 'admin' && <button className="delete-link" onClick={() => deleteNotice(notice._id)}>Delete</button>}</footer>
      </article>)}</div> : <EmptyState title="No notices yet" description={user.role === 'admin' ? 'Post the first update for your community.' : 'New society announcements will appear here.'} />}
      {creating && <Modal title="Post a community notice" onClose={() => setCreating(false)}>
        <form className="form-stack" onSubmit={createNotice}>
          <label>Title<input maxLength="160" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label>Announcement<textarea rows="5" maxLength="5000" required value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} /></label>
          <div className="form-row">
            <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{['General', 'Maintenance', 'Emergency', 'Event'].map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>Target block<input maxLength="20" value={form.targetBlock} onChange={(event) => setForm({ ...form, targetBlock: event.target.value || 'ALL' })} placeholder="ALL" /></label>
          </div>
          <label className="checkbox-label"><input type="checkbox" checked={form.pinned} onChange={(event) => setForm({ ...form, pinned: event.target.checked })} /> Pin this notice</label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary full-width" disabled={saving}>{saving ? 'Posting…' : 'Publish notice'}</button>
        </form>
      </Modal>}
    </div>
  );
}
