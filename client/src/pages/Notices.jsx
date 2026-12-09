import React, { useEffect, useState } from 'react';
import { Pin, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';

export default function Notices() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canPost = user?.role === 'admin' || user?.role === 'faculty';

  const [notices, setNotices] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'Academic',
    targetAudience: 'all',
    pinned: false,
  });

  async function loadNotices() {
    setLoading(true);
    try {
      const qs = category ? `?category=${category}` : '';
      const data = await apiFetch(`/notices${qs}`);
      setNotices(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotices();
  }, [category]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiFetch('/notices', { method: 'POST', body: JSON.stringify(form) });
      showToast('Announcement published');
      setModalOpen(false);
      setForm({ title: '', content: '', category: 'Academic', targetAudience: 'all', pinned: false });
      loadNotices();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function togglePin(id) {
    try {
      await apiFetch(`/notices/${id}/pin`, { method: 'PATCH' });
      loadNotices();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this notice?')) return;
    try {
      await apiFetch(`/notices/${id}`, { method: 'DELETE' });
      showToast('Notice removed');
      loadNotices();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="toolbar-filters">
          <select className="select" style={{ width: 'auto' }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Academic">Academic</option>
            <option value="Exam">Exam</option>
            <option value="Event">Event</option>
            <option value="Urgent">Urgent</option>
            <option value="General">General</option>
          </select>
        </div>
        {canPost && (
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            Post Announcement
          </button>
        )}
      </div>

      {loading ? (
        <div className="card">Loading notices...</div>
      ) : notices.length === 0 ? (
        <div className="card empty-state">No notices posted in this category.</div>
      ) : (
        <div className="stack">
          {notices.map((n) => (
            <div className="card" key={n._id}>
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                <div className="row">
                  {n.pinned && <Pin size={16} color="var(--primary)" />}
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{n.title}</h3>
                </div>
                <div className="row">
                  <StatusBadge status={n.category} />
                  <span className="badge badge-primary">{n.targetAudience}</span>
                  {canPost && (
                    <>
                      <button type="button" className="icon-btn" onClick={() => togglePin(n._id)} title="Toggle pin">
                        <Pin size={15} />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => handleDelete(n._id)} title="Delete">
                        <Trash2 size={15} color="var(--danger)" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p style={{ marginBottom: 10 }}>{n.content}</p>
              <div className="muted">
                Posted by {n.postedByName} · {new Date(n.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Post Campus Announcement" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Title *</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Academic">Academic</option>
                <option value="Exam">Exam</option>
                <option value="Event">Event</option>
                <option value="Urgent">Urgent</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Audience</label>
              <select className="select" value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}>
                <option value="all">Everyone</option>
                <option value="students">Students Only</option>
                <option value="faculty">Faculty Only</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Message *</label>
              <textarea rows="4" className="textarea" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="row" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />
                <span>Pin announcement to top</span>
              </label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
