const serviceTransitions = {
  Open: ['Assigned', 'Cancelled'],
  Assigned: ['In Progress', 'Cancelled'],
  'In Progress': ['Resolved', 'Cancelled'],
  Resolved: ['Closed'],
  Closed: [],
  Cancelled: [],
};

const bookingTransitions = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed', 'Cancelled'],
  Completed: [],
  Rejected: [],
  Cancelled: [],
};

export function canTransitionService(from, to) {
  return serviceTransitions[from]?.includes(to) ?? false;
}

export function canTransitionBooking(from, to) {
  return bookingTransitions[from]?.includes(to) ?? false;
}

export function serviceSlaHours(priority) {
  return { Low: 72, Medium: 48, High: 24, Urgent: 4 }[priority];
}
