import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { errorMessage } from '../utils/errors.js';

function sumStatuses(statuses, keys) {
  return keys.reduce((total, key) => total + (statuses[key] || 0), 0);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(errorMessage(requestError)));
  }, []);

  if (!stats && !error) return <Loader label="Loading your community overview" />;

  const serviceTotal = sumStatuses(stats?.services || {}, Object.keys(stats?.services || {}));
  const activeServices = sumStatuses(stats?.services || {}, ['Open', 'Assigned', 'In Progress']);
  const activeBookings = sumStatuses(stats?.bookings || {}, ['Pending', 'Approved', 'In Progress']);
  const cards = user.role === 'staff'
    ? [
      { label: 'Assigned requests', value: serviceTotal, note: `${activeServices} need attention` },
      { label: 'In progress', value: stats?.services?.['In Progress'] || 0, note: 'Your active jobs' },
      { label: 'Resolved', value: stats?.services?.Resolved || 0, note: 'Completed work' },
    ]
    : [
      { label: user.role === 'admin' ? 'Open service requests' : 'My active requests', value: activeServices, note: 'Across all current tickets' },
      { label: user.role === 'admin' ? 'Pending approvals' : 'Active bookings', value: user.role === 'admin' ? stats?.bookings?.Pending || 0 : activeBookings, note: 'Bookings and installations' },
      { label: 'Completed bookings', value: stats?.bookings?.Completed || 0, note: 'Finished this period' },
    ];

  return (
    <div>
      <section className="welcome-strip">
        <div><span className="eyebrow">{user.role === 'admin' ? 'SOCIETY OPERATIONS' : 'YOUR COMMUNITY'}</span><h1>Good to see you, {user.name.split(' ')[0]}</h1><p>Here’s what’s happening in your society today.</p></div>
        <div className="welcome-building" aria-hidden="true"><span>⌂</span><i /><i /><i /></div>
      </section>
      {error && <div className="form-error" role="alert">{error}</div>}
      <section className="stats-grid">
        {cards.map((card, index) => <article className="stat-card" key={card.label}><span className={`stat-icon icon-${index}`}>{['◷', '◇', '✓'][index]}</span><span className="stat-label">{card.label}</span><strong>{card.value}</strong><small>{card.note}</small></article>)}
      </section>
      <div className="dashboard-columns">
        <section className="content-card">
          <header className="section-header"><div><h2>Recent service requests</h2><p>Latest activity from your community</p></div><Link to="/services" className="text-link">View all →</Link></header>
          {stats?.recentServices?.length ? <div className="activity-list">{stats.recentServices.map((item) => <article className="activity-row" key={item._id}><span className="activity-mark">⌂</span><div className="activity-main"><strong>{item.title}</strong><small>{item.requestCode} · {item.resident?.name || `${item.block} ${item.flatNumber}`}</small></div><StatusBadge value={item.status} /></article>)}</div> : <EmptyState title="No service requests yet" description="New requests will show up here." />}
        </section>
        <section className="content-card">
          <header className="section-header"><div><h2>Community notices</h2><p>Updates to keep you informed</p></div><Link to="/notices" className="text-link">All notices →</Link></header>
          {stats?.pinnedNotices?.length ? <div className="notice-mini-list">{stats.pinnedNotices.map((notice) => <article key={notice._id} className="notice-mini"><span className="notice-pin">PINNED · {notice.category}</span><strong>{notice.title}</strong><small>{new Date(notice.createdAt).toLocaleDateString()}</small></article>)}</div> : <EmptyState title="All caught up" description="Pinned notices will appear here." />}
        </section>
      </div>
    </div>
  );
}
