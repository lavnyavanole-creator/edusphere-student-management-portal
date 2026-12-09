import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';

const EMPTY_FORM = {
  studentId: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dob: '',
  gender: 'Other',
  bloodGroup: 'O+',
  address: '',
  guardianName: '',
  guardianRelation: 'Parent',
  guardianPhone: '',
  course: '',
  year: 1,
  semester: 1,
  status: 'active',
  mentorName: '',
};

export default function Students() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'faculty';
  const canDelete = user?.role === 'admin';

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadCourses() {
    try {
      const data = await apiFetch('/courses');
      setCourses(data);
    } catch {
      // handled on students fetch
    }
  }

  async function loadStudents(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: targetPage,
        limit: 8,
        search,
        course: courseFilter,
        year: yearFilter,
        status: statusFilter,
      });
      const res = await apiFetch(`/students?${params.toString()}`);
      setStudents(res.data);
      setTotal(res.total);
      setPage(res.page);
      setTotalPages(res.totalPages);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(1), 220);
    return () => clearTimeout(timer);
  }, [search, courseFilter, yearFilter, statusFilter]);

  function openAddModal() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, course: courses[0]?._id || '' });
    setModalOpen(true);
  }

  function openEditModal(student) {
    setEditingId(student._id);
    setForm({
      studentId: student.studentId || '',
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      email: student.email || '',
      phone: student.phone || '',
      dob: student.dob || '',
      gender: student.gender || 'Other',
      bloodGroup: student.bloodGroup || 'O+',
      address: student.address || '',
      guardianName: student.guardian?.name || '',
      guardianRelation: student.guardian?.relation || 'Parent',
      guardianPhone: student.guardian?.phone || '',
      course: student.course?._id || student.course || '',
      year: student.year || 1,
      semester: student.semester || 1,
      status: student.status || 'active',
      mentorName: student.mentorName || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        studentId: form.studentId || undefined,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        dob: form.dob,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        address: form.address,
        guardian: {
          name: form.guardianName,
          relation: form.guardianRelation,
          phone: form.guardianPhone,
        },
        course: form.course,
        year: Number(form.year),
        semester: Number(form.semester),
        status: form.status,
        mentorName: form.mentorName,
      };

      if (editingId) {
        await apiFetch(`/students/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Student record updated');
      } else {
        await apiFetch('/students', { method: 'POST', body: JSON.stringify(payload) });
        showToast('New student enrolled');
      }
      setModalOpen(false);
      loadStudents(page);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, fullName) {
    if (!window.confirm(`Remove ${fullName} and all linked academic records?`)) return;
    try {
      await apiFetch(`/students/${id}`, { method: 'DELETE' });
      showToast('Student removed');
      loadStudents(page);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function exportCSV() {
    const header = ['Student ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Course', 'Year', 'Status'];
    const rows = students.map((s) => [
      s.studentId,
      s.firstName,
      s.lastName,
      s.email,
      s.phone,
      s.course?.code || '',
      s.year,
      s.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students-directory.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="stack">
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input"
                placeholder="Search name, ID, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select className="select" style={{ width: 'auto' }} value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.code}
                </option>
              ))}
            </select>

            <select className="select" style={{ width: 'auto' }} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
              <option value="">All Years</option>
              {[1, 2, 3, 4].map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>

            <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="graduated">Graduated</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="row">
            <button type="button" className="btn btn-outline" onClick={exportCSV}>
              <Download size={16} />
              Export CSV
            </button>
            {canEdit && (
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} />
                Add Student
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading student directory...</div>
        ) : students.length === 0 ? (
          <div className="empty-state">No students match your current search or filters.</div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Student ID</th>
                    <th>Course</th>
                    <th>Year / Sem</th>
                    <th>Status</th>
                    <th>Contact</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <div className="row">
                          <div className="avatar" style={{ background: s.avatarColor || '#4f46e5' }}>
                            {s.firstName[0]}
                            {s.lastName[0]}
                          </div>
                          <div>
                            <Link to={`/students/${s._id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                              {s.firstName} {s.lastName}
                            </Link>
                            <div className="muted">{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{s.studentId}</strong>
                      </td>
                      <td>
                        <div>{s.course?.code}</div>
                        <div className="muted">{s.course?.name}</div>
                      </td>
                      <td>
                        Year {s.year} · Sem {s.semester}
                      </td>
                      <td>
                        <StatusBadge status={s.status} />
                      </td>
                      <td>{s.phone}</td>
                      <td>
                        <div className="row">
                          <Link to={`/students/${s._id}`} className="icon-btn" title="View full profile">
                            <Eye size={16} />
                          </Link>
                          {canEdit && (
                            <button type="button" className="icon-btn" onClick={() => openEditModal(s)} title="Edit">
                              <Pencil size={16} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => handleDelete(s._id, `${s.firstName} ${s.lastName}`)}
                              title="Delete"
                            >
                              <Trash2 size={16} color="var(--danger)" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="row" style={{ justifyContent: 'space-between', marginTop: 16 }}>
              <span className="muted">
                Showing {students.length} of {total} students
              </span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1}
                  onClick={() => loadStudents(page - 1)}
                >
                  Previous
                </button>
                <span className="muted">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => loadStudents(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={modalOpen} title={editingId ? 'Edit Student Details' : 'Enroll New Student'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input className="input" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input className="input" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Student ID (auto if blank)</label>
              <input className="input" placeholder="STU-2026-009" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Course *</label>
              <select className="select" required value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                <option value="">Select course...</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year</label>
              <input type="number" min="1" max="6" className="input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <input type="number" min="1" max="12" className="input" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="graduated">Graduated</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input type="date" className="input" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <input className="input" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Faculty Mentor</label>
              <input className="input" value={form.mentorName} onChange={(e) => setForm({ ...form, mentorName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Guardian Name</label>
              <input className="input" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Guardian Phone</label>
              <input className="input" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Residential Address</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Student' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
