import React from 'react';

const STATUS_MAP = {
  active: 'badge-success',
  paid: 'badge-success',
  present: 'badge-success',
  graduated: 'badge-info',
  on_leave: 'badge-warning',
  partial: 'badge-warning',
  late: 'badge-warning',
  pending: 'badge-warning',
  suspended: 'badge-danger',
  overdue: 'badge-danger',
  absent: 'badge-danger',
  Urgent: 'badge-danger',
  Exam: 'badge-primary',
  Academic: 'badge-info',
  Event: 'badge-success',
  General: 'badge-warning',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || 'badge-primary';
  const label = String(status || '').replace(/_/g, ' ');
  return <span className={`badge ${cls}`}>{label}</span>;
}
