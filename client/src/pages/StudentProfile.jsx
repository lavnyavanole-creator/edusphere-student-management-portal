import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, IdCard, Mail, MapPin, Phone, Printer, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../api/client';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function StudentProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState('overview');
  const [idModal, setIdModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch(`/students/${id}`)
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="card">Loading student profile...</div>;
  if (error) return <div className="card">Error: {error}</div>;

  const { student, attendanceSummary, results, fees } = profile;
  const initials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();

  return (
    <div className="stack">
      <div className="row no-print" style={{ justifyContent: 'space-between' }}>
        <Link to="/students" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          Back to Directory
        </Link>
        <div className="row">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setIdModal(true)}>
            <IdCard size={16} />
            Student ID Card
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={16} />
            Print Profile
          </button>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div className="row" style={{ gap: 16 }}>
            <div className="avatar avatar-lg" style={{ background: student.avatarColor || '#4f46e5' }}>
              {initials}
            </div>
            <div>
              <div className="row" style={{ gap: 10 }}>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  {student.firstName} {student.lastName}
                </h2>
                <StatusBadge status={student.status} />
              </div>
              <div className="muted" style={{ marginTop: 4 }}>
                {student.studentId} · {student.course?.name} ({student.course?.code}) · Year {student.year} (Sem {student.semester})
              </div>
              <div className="row muted" style={{ marginTop: 8, gap: 16, flexWrap: 'wrap' }}>
                <span className="row" style={{ gap: 5 }}>
                  <Mail size={14} /> {student.email}
                </span>
                <span className="row" style={{ gap: 5 }}>
                  <Phone size={14} /> {student.phone}
                </span>
                {student.address && (
                  <span className="row" style={{ gap: 5 }}>
                    <MapPin size={14} /> {student.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="row" style={{ gap: 18 }}>
            <div style={{ textAlign: 'center' }}>
              <div className="muted">Attendance</div>
              <strong style={{ fontSize: '1.3rem', color: attendanceSummary.attendanceRate < 75 ? 'var(--danger)' : 'var(--success)' }}>
                {attendanceSummary.attendanceRate}%
              </strong>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div className="muted">Latest GPA</div>
              <strong style={{ fontSize: '1.3rem' }}>{results[0]?.gpa ?? '—'}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tabs no-print">
          <button type="button" className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            Personal & Academic
          </button>
          <button type="button" className={`tab-btn ${tab === 'attendance' ? 'active' : ''}`} onClick={() => setTab('attendance')}>
            Attendance ({attendanceSummary.totalClasses})
          </button>
          <button type="button" className={`tab-btn ${tab === 'results' ? 'active' : ''}`} onClick={() => setTab('results')}>
            Exam Results ({results.length})
          </button>
          <button type="button" className={`tab-btn ${tab === 'fees' ? 'active' : ''}`} onClick={() => setTab('fees')}>
            Fee Ledger ({fees.length})
          </button>
        </div>

        {tab === 'overview' && (
          <div className="grid-2">
            <div className="stack" style={{ gap: 10 }}>
              <h3 className="card-title">Personal & Emergency Details</h3>
              <div className="muted">Date of Birth: <strong>{student.dob || 'Not set'}</strong></div>
              <div className="muted">Gender: <strong>{student.gender}</strong></div>
              <div className="muted">Blood Group: <strong>{student.bloodGroup || '—'}</strong></div>
              <div className="muted">
                Guardian: <strong>{student.guardian?.name || 'Not set'}</strong> ({student.guardian?.relation || 'Parent'})
              </div>
              <div className="muted">Guardian Phone: <strong>{student.guardian?.phone || '—'}</strong></div>
            </div>
            <div className="stack" style={{ gap: 10 }}>
              <h3 className="card-title">Academic Enrollment</h3>
              <div className="muted">Department: <strong>{student.course?.department}</strong></div>
              <div className="muted">Admission Date: <strong>{student.admissionDate}</strong></div>
              <div className="muted">Faculty Mentor: <strong>{student.mentorName || 'Unassigned'}</strong></div>
              <div className="muted">Program Duration: <strong>{student.course?.durationYears} Years</strong></div>
            </div>
          </div>
        )}

        {tab === 'attendance' && (
          <div className="stack">
            <div className="row" style={{ gap: 20 }}>
              <span className="badge badge-success">Attended: {attendanceSummary.attendedClasses}</span>
              <span className="badge badge-danger">Absent: {attendanceSummary.absentClasses}</span>
              <span className="badge badge-primary">Total Classes: {attendanceSummary.totalClasses}</span>
            </div>
            {attendanceSummary.recentLogs.length === 0 ? (
              <p className="muted">No attendance logs recorded yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Subject</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceSummary.recentLogs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.date}</td>
                        <td>{log.subjectCode}</td>
                        <td>
                          <StatusBadge status={log.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'results' && (
          <div className="stack">
            {results.length === 0 ? (
              <p className="muted">No exam results published for this student yet.</p>
            ) : (
              results.map((r) => (
                <div key={r._id} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 12 }}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <strong>
                        Semester {r.semester} — {r.examType} Exam
                      </strong>
                      <div className="muted">Date: {r.examDate}</div>
                    </div>
                    <div className="row">
                      <span className="badge badge-primary">GPA: {r.gpa}</span>
                      <span className="badge badge-success">{r.percentage}%</span>
                    </div>
                  </div>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Subject</th>
                        <th>Score</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.marks.map((m, idx) => (
                        <tr key={idx}>
                          <td>{m.subjectCode}</td>
                          <td>{m.subjectName}</td>
                          <td>
                            {m.score} / {m.maxScore}
                          </td>
                          <td>
                            <span className="badge badge-info">{m.grade}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'fees' && (
          <div className="table-wrap">
            {fees.length === 0 ? (
              <p className="muted">No fee records found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Semester</th>
                    <th>Amount Due</th>
                    <th>Paid</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {fees.map((f) => (
                    <tr key={f._id}>
                      <td>{f.title}</td>
                      <td>Sem {f.semester}</td>
                      <td>${f.amountDue.toLocaleString()}</td>
                      <td>${f.amountPaid.toLocaleString()}</td>
                      <td>{f.dueDate}</td>
                      <td>
                        <StatusBadge status={f.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      <Modal open={idModal} title="Digital Student ID Card" onClose={() => setIdModal(false)}>
        <div className="id-card">
          <div className="id-card-banner">
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>EDUSPHERE UNIVERSITY</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Official Student Identity Card</div>
            </div>
            <ShieldCheck size={24} />
          </div>
          <div className="id-card-body">
            <div className="row" style={{ gap: 14, marginBottom: 14 }}>
              <div className="avatar avatar-lg" style={{ background: student.avatarColor || '#4f46e5' }}>
                {initials}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                  {student.firstName} {student.lastName}
                </div>
                <div className="muted">{student.studentId}</div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--primary)' }}>
                  {student.course?.name}
                </div>
              </div>
            </div>
            <div className="stack" style={{ gap: 6, fontSize: '0.86rem' }}>
              <div>Department: <strong>{student.course?.department}</strong></div>
              <div>Valid Year: <strong>Year {student.year} · Sem {student.semester}</strong></div>
              <div>Blood Group: <strong>{student.bloodGroup || 'O+'}</strong></div>
              <div>Emergency: <strong>{student.guardian?.phone || student.phone}</strong></div>
            </div>
          </div>
        </div>
        <div className="modal-footer no-print">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} />
            Print ID Card
          </button>
        </div>
      </Modal>
    </div>
  );
}
