import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Users } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Courses() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    name: '',
    department: '',
    durationYears: 4,
    annualFee: 4500,
    description: '',
    subjectsText: 'CS101:Intro to Computing:4:1',
  });

  async function loadCourses() {
    setLoading(true);
    try {
      const data = await apiFetch('/courses');
      setCourses(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      const subjects = form.subjectsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [code, name, credits = '3', semester = '1'] = line.split(':').map((p) => p.trim());
          return { code, name, credits: Number(credits) || 3, semester: Number(semester) || 1 };
        });

      await apiFetch('/courses', {
        method: 'POST',
        body: JSON.stringify({
          code: form.code,
          name: form.name,
          department: form.department,
          durationYears: Number(form.durationYears),
          annualFee: Number(form.annualFee),
          description: form.description,
          subjects,
        }),
      });
      showToast('Course created');
      setModalOpen(false);
      loadCourses();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete course ${name}?`)) return;
    try {
      await apiFetch(`/courses/${id}`, { method: 'DELETE' });
      showToast('Course deleted');
      loadCourses();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Degree Programs & Subjects</h2>
          <p className="muted">Manage academic curricula, annual tuition rates, and subject credits.</p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            Add Course
          </button>
        )}
      </div>

      {loading ? (
        <div className="card">Loading courses...</div>
      ) : (
        <div className="grid-2">
          {courses.map((course) => (
            <div className="card stack" key={course._id}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span className="badge badge-primary">{course.code}</span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 8 }}>{course.name}</h3>
                  <div className="muted">
                    {course.department} · {course.durationYears} Years · ${course.annualFee.toLocaleString()}/yr
                  </div>
                </div>
                <div className="row">
                  <span className="badge badge-info">
                    <Users size={13} /> {course.enrolledCount} enrolled
                  </span>
                  {isAdmin && (
                    <button type="button" className="icon-btn" onClick={() => handleDelete(course._id, course.name)}>
                      <Trash2 size={15} color="var(--danger)" />
                    </button>
                  )}
                </div>
              </div>

              {course.description && <p className="muted">{course.description}</p>}

              <div>
                <div className="row muted" style={{ fontWeight: 700, marginBottom: 8 }}>
                  <BookOpen size={15} /> Core Subjects ({course.subjects?.length || 0})
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  {(course.subjects || []).map((sub, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '7px 10px',
                        borderRadius: 8,
                        background: 'var(--surface-alt)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <span>
                        <strong>{sub.code}</strong> — {sub.name}
                      </span>
                      <span className="muted">
                        Sem {sub.semester} · {sub.credits} Cr
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Add New Course Program" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Course Code *</label>
              <input className="input" placeholder="BSC-DS" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Department *</label>
              <input className="input" placeholder="Data Science" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Program Name *</label>
              <input className="input" placeholder="B.Sc. Data Science" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (Years)</label>
              <input type="number" min="1" max="6" className="input" value={form.durationYears} onChange={(e) => setForm({ ...form, durationYears: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Annual Fee ($)</label>
              <input type="number" min="0" className="input" value={form.annualFee} onChange={(e) => setForm({ ...form, annualFee: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Description</label>
              <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Subjects (one per line: CODE:Name:Credits:Semester)</label>
              <textarea
                rows="3"
                className="textarea"
                value={form.subjectsText}
                onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Course
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
