import React, { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, Save } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';

export default function Attendance() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canMark = user?.role === 'admin' || user?.role === 'faculty';

  const [tab, setTab] = useState(canMark ? 'mark' : 'report');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [marksMap, setMarksMap] = useState({});
  const [report, setReport] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch('/courses').then((data) => {
      setCourses(data);
      if (data.length > 0) {
        setSelectedCourse(data[0]._id);
        setSubjectCode(data[0].subjects?.[0]?.code || 'GEN101');
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    const courseObj = courses.find((c) => c._id === selectedCourse);
    if (courseObj && courseObj.subjects?.length && !courseObj.subjects.some((s) => s.code === subjectCode)) {
      setSubjectCode(courseObj.subjects[0].code);
    }
    apiFetch(`/students?course=${selectedCourse}&limit=100`).then((res) => {
      setStudents(res.data);
      const initial = {};
      res.data.forEach((s) => {
        initial[s._id] = 'present';
      });
      setMarksMap(initial);
    });
  }, [selectedCourse, courses]);

  async function loadReport() {
    try {
      const data = await apiFetch('/attendance/report');
      setReport(data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    loadReport();
  }, []);

  async function saveBulkAttendance() {
    if (!students.length) return;
    setSaving(true);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        status: marksMap[s._id] || 'present',
      }));
      const res = await apiFetch('/attendance/bulk', {
        method: 'POST',
        body: JSON.stringify({ courseId: selectedCourse, subjectCode, date, records }),
      });
      showToast(res.message);
      loadReport();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  const currentCourse = courses.find((c) => c._id === selectedCourse);

  return (
    <div className="stack">
      <div className="card">
        <div className="tabs">
          {canMark && (
            <button type="button" className={`tab-btn ${tab === 'mark' ? 'active' : ''}`} onClick={() => setTab('mark')}>
              Mark Class Attendance
            </button>
          )}
          <button type="button" className={`tab-btn ${tab === 'report' ? 'active' : ''}`} onClick={() => setTab('report')}>
            Attendance Report & Alerts
          </button>
        </div>

        {tab === 'mark' && canMark && (
          <div className="stack">
            <div className="toolbar">
              <div className="toolbar-filters">
                <select className="select" style={{ width: 'auto' }} value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>

                <select className="select" style={{ width: 'auto' }} value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)}>
                  {(currentCourse?.subjects || []).map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.code} — {sub.name}
                    </option>
                  ))}
                </select>

                <input type="date" className="input" style={{ width: 'auto' }} value={date} onChange={(e) => setDate(e.target.value)} />
              </div>

              <button type="button" className="btn btn-primary" onClick={saveBulkAttendance} disabled={saving || !students.length}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>

            {students.length === 0 ? (
              <div className="empty-state">No students enrolled in this course yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Year</th>
                      <th>Mark Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s._id}>
                        <td>
                          <strong>{s.studentId}</strong>
                        </td>
                        <td>
                          {s.firstName} {s.lastName}
                        </td>
                        <td>Year {s.year}</td>
                        <td>
                          <div className="row">
                            {['present', 'late', 'absent'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setMarksMap({ ...marksMap, [s._id]: st })}
                                className={`btn btn-sm ${marksMap[s._id] === st ? 'btn-primary' : 'btn-outline'}`}
                                style={{ textTransform: 'capitalize' }}
                              >
                                {marksMap[s._id] === st && <CheckCircle2 size={14} />}
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'report' && (
          <div className="table-wrap">
            {report.length === 0 ? (
              <div className="empty-state">No attendance records available.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Present</th>
                    <th>Late</th>
                    <th>Absent</th>
                    <th>Rate</th>
                    <th>Standing</th>
                  </tr>
                </thead>
                <tbody>
                  {report.map((row) => (
                    <tr key={row.studentId}>
                      <td>
                        <strong>{row.rollNo}</strong>
                      </td>
                      <td>{row.name}</td>
                      <td>{row.courseCode}</td>
                      <td>{row.present}</td>
                      <td>{row.late}</td>
                      <td>{row.absent}</td>
                      <td>
                        <strong style={{ color: row.atRisk ? 'var(--danger)' : 'var(--success)' }}>{row.percentage}%</strong>
                      </td>
                      <td>
                        {row.atRisk ? (
                          <StatusBadge status="overdue" />
                        ) : (
                          <span className="badge badge-success">
                            <CalendarCheck size={12} /> Good
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
