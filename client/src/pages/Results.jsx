import React, { useEffect, useState } from 'react';
import { Award, Plus, Printer, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Results() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'faculty';

  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    studentId: '',
    semester: 1,
    examType: 'Final',
    remarks: '',
    subjectCode: 'CS101',
    subjectName: 'Programming Fundamentals',
    score: 88,
    maxScore: 100,
  });

  async function loadData() {
    setLoading(true);
    try {
      const [resData, stuData] = await Promise.all([
        apiFetch('/results'),
        canEdit ? apiFetch('/students?limit=100') : Promise.resolve({ data: [] }),
      ]);
      setResults(resData);
      setStudents(stuData.data || []);
      if (stuData.data?.length && !form.studentId) {
        setForm((prev) => ({ ...prev, studentId: stuData.data[0]._id }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handlePublish(e) {
    e.preventDefault();
    try {
      await apiFetch('/results', {
        method: 'POST',
        body: JSON.stringify({
          studentId: form.studentId,
          semester: Number(form.semester),
          examType: form.examType,
          remarks: form.remarks,
          marks: [
            {
              subjectCode: form.subjectCode,
              subjectName: form.subjectName,
              score: Number(form.score),
              maxScore: Number(form.maxScore),
            },
          ],
        }),
      });
      showToast('Exam result published');
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this exam result?')) return;
    try {
      await apiFetch(`/results/${id}`, { method: 'DELETE' });
      showToast('Result deleted');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="stack">
      <div className="row no-print" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Academic Results & Transcripts</h2>
          <p className="muted">Automatic GPA & grade calculation with printable report cards.</p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-outline" onClick={() => window.print()}>
            <Printer size={16} />
            Print Report
          </button>
          {canEdit && (
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              Publish Result
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card">Loading exam results...</div>
      ) : results.length === 0 ? (
        <div className="card empty-state">No exam results available yet.</div>
      ) : (
        <div className="stack">
          {results.map((r) => (
            <div className="card" key={r._id}>
              <div className="card-header">
                <div className="row">
                  <Award size={20} color="var(--primary)" />
                  <div>
                    <strong>
                      {r.student?.firstName} {r.student?.lastName}
                    </strong>{' '}
                    <span className="muted">({r.student?.studentId})</span>
                    <div className="muted">
                      {r.course?.code} · Semester {r.semester} · {r.examType} · {r.examDate}
                    </div>
                  </div>
                </div>
                <div className="row">
                  <span className="badge badge-primary">GPA {r.gpa}</span>
                  <span className="badge badge-success">{r.percentage}%</span>
                  {canEdit && (
                    <button type="button" className="icon-btn no-print" onClick={() => handleDelete(r._id)}>
                      <Trash2 size={15} color="var(--danger)" />
                    </button>
                  )}
                </div>
              </div>

              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Subject Code</th>
                      <th>Subject Name</th>
                      <th>Marks</th>
                      <th>Grade</th>
                      <th>Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.marks.map((m, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>{m.subjectCode}</strong>
                        </td>
                        <td>{m.subjectName}</td>
                        <td>
                          {m.score} / {m.maxScore}
                        </td>
                        <td>
                          <span className="badge badge-info">{m.grade}</span>
                        </td>
                        <td>{m.gradePoint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {r.remarks && (
                <div className="muted" style={{ marginTop: 10 }}>
                  Remarks: {r.remarks}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Publish Exam Result" onClose={() => setModalOpen(false)}>
        <form onSubmit={handlePublish}>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Student *</label>
              <select className="select" required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.studentId} — {s.firstName} {s.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <input type="number" min="1" max="12" className="input" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Exam Type</label>
              <select className="select" value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}>
                <option value="Final">Final</option>
                <option value="Midterm">Midterm</option>
                <option value="Practical">Practical</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject Code *</label>
              <input className="input" required value={form.subjectCode} onChange={(e) => setForm({ ...form, subjectCode: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Subject Name *</label>
              <input className="input" required value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Score *</label>
              <input type="number" min="0" className="input" required value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Max Score *</label>
              <input type="number" min="1" className="input" required value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Remarks</label>
              <input className="input" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Publish Result
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
