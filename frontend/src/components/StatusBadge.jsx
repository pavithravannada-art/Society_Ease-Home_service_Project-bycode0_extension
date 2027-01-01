const classes = {
  Open: 'neutral',
  Pending: 'warning',
  Assigned: 'info',
  Approved: 'success',
  Resolved: 'success',
  Completed: 'success',
  'In Progress': 'info',
  Rejected: 'danger',
  Cancelled: 'muted',
  Closed: 'muted',
  Urgent: 'danger',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

export default function StatusBadge({ value }) {
  return <span className={`badge badge-${classes[value] || 'neutral'}`}>{value}</span>;
}
