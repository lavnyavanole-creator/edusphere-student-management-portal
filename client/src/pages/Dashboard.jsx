import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, BookOpen, CalendarCheck, CreditCard, GraduationCap, Users } from 'lucide-react';
import { apiFetch } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/dashboard/stats')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card">Loading dashboard analytics...</div>;
  if (error) return <div className="card">Error: {error}</div>;

  const { kpis, studentsByCourse, statusCounts, lowAttendanceStudents, recentNotices, pendingFees } = data;
  const maxCourseCount = Math.max(...studentsByCourse.map((c) => c.count), 1);

  return (
    <div className="stack">
      <div className="grid-4">
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Students</div>
            <div className="kpi-value">{kpis.totalStudents}</div>
            <div className="kpi-sub">{kpis.activeStudents} currently active</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Users size={22} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Active Courses</div>
            <div className="kpi-value">{kpis.totalCourses}</div>
            <div className="kpi-sub">Avg GPA: {kpis.avgGpa || '—'}</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <BookOpen size={22} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Attendance Rate</div>
            <div className="kpi-value">{kpis.avgAttendanceRate}%</div>
            <div className="kpi-sub">{lowAttendanceStudents.length} below 75%</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CalendarCheck size={22} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Fee Collection</div>
            <div className="kpi-value">${kpis.totalFeeCollected.toLocaleString()}</div>
            <div className="kpi-sub">{kpis.pendingFeeCount} pending invoices</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <CreditCard size={22} />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Enrollment by Course</h2>
            <Link to="/courses" className="btn btn-outline btn-sm">
              View Courses
            </Link>
          </div>
          {studentsByCourse.map((course) => (
            <div className="bar-row" key={course.code}>
              <div className="bar-meta">
                <span>
                  {course.code} — {course.name}
                </span>
                <span>{course.count} students</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.round((course.count / maxCourseCount) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Student Status Breakdown</h2>
            <Link to="/students" className="btn btn-outline btn-sm">
              Open Directory
            </Link>
          </div>
          <div className="grid-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div
                key={status}
                style={{
                  padding: 14,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <StatusBadge status={status} />
                <strong style={{ fontSize: '1.25rem' }}>{count}</strong>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <AlertTriangle size={16} color="var(--warning)" />
              <strong style={{ fontSize: '0.9rem' }}>Attendance Alerts (&lt; 75%)</strong>
            </div>
            {lowAttendanceStudents.length === 0 ? (
              <p className="muted">All students meet the 75% attendance threshold.</p>
            ) : (
              <div className="stack" style={{ gap: 8 }}>
                {lowAttendanceStudents.map((s) => (
                  <Link
                    key={s._id}
                    to={`/students/${s._id}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--danger-soft)',
                    }}
                  >
                    <span>
                      <strong>{s.name}</strong> ({s.rollNo || s.studentId})
                    </span>
                    <strong style={{ color: 'var(--danger)' }}>{s.rate}%</strong>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="row">
              <Bell size={18} color="var(--primary)" />
              <h2 className="card-title">Recent Campus Notices</h2>
            </div>
            <Link to="/notices" className="btn btn-outline btn-sm">
              All Notices
            </Link>
          </div>
          {recentNotices.length === 0 ? (
            <p className="muted">No announcements posted yet.</p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              {recentNotices.map((n) => (
                <div
                  key={n._id}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: 'var(--surface-alt)',
                  }}
                >
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.94rem' }}>{n.title}</strong>
                    <StatusBadge status={n.category} />
                  </div>
                  <p className="muted">{n.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="row">
              <GraduationCap size={18} color="var(--warning)" />
              <h2 className="card-title">Pending Fee Invoices</h2>
            </div>
            <Link to="/fees" className="btn btn-outline btn-sm">
              Manage Fees
            </Link>
          </div>
          {pendingFees.length === 0 ? (
            <p className="muted">All fee invoices are paid in full.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Balance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingFees.map((f) => (
                    <tr key={f._id}>
                      <td>
                        <strong>
                          {f.student?.firstName} {f.student?.lastName}
                        </strong>
                        <div className="muted">{f.title}</div>
                      </td>
                      <td>${(f.amountDue - f.amountPaid).toLocaleString()}</td>
                      <td>
                        <StatusBadge status={f.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
