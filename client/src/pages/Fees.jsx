import React, { useEffect, useState } from 'react';
import { CreditCard, Plus, Printer, Receipt } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';

export default function Fees() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [invoiceModal, setInvoiceModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);

  const [invoiceForm, setInvoiceForm] = useState({
    studentId: '',
    semester: 1,
    title: 'Semester Tuition Fee',
    amountDue: 2400,
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [payForm, setPayForm] = useState({ amount: '', method: 'Bank Transfer', note: '' });

  async function loadFees() {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const [feeData, stuData] = await Promise.all([
        apiFetch(`/fees${params}`),
        isAdmin ? apiFetch('/students?limit=100') : Promise.resolve({ data: [] }),
      ]);
      setFees(feeData);
      setStudents(stuData.data || []);
      if (stuData.data?.length && !invoiceForm.studentId) {
        setInvoiceForm((prev) => ({ ...prev, studentId: stuData.data[0]._id }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFees();
  }, [statusFilter]);

  async function handleCreateInvoice(e) {
    e.preventDefault();
    try {
      await apiFetch('/fees', { method: 'POST', body: JSON.stringify(invoiceForm) });
      showToast('Fee invoice created');
      setInvoiceModal(false);
      loadFees();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handlePayment(e) {
    e.preventDefault();
    try {
      await apiFetch(`/fees/${payModal._id}/pay`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(payForm.amount),
          method: payForm.method,
          note: payForm.note,
        }),
      });
      showToast('Payment recorded & receipt generated');
      setPayModal(null);
      loadFees();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Invoices</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          {isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setInvoiceModal(true)}>
              <Plus size={16} />
              Create Invoice
            </button>
          )}
        </div>

        {loading ? (
          <div className="empty-state">Loading fee records...</div>
        ) : fees.length === 0 ? (
          <div className="empty-state">No fee invoices found.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Invoice</th>
                  <th>Due Amount</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => {
                  const balance = Math.max(f.amountDue - f.amountPaid, 0);
                  return (
                    <tr key={f._id}>
                      <td>
                        <strong>
                          {f.student?.firstName} {f.student?.lastName}
                        </strong>
                        <div className="muted">{f.student?.studentId}</div>
                      </td>
                      <td>
                        <div>{f.title}</div>
                        <div className="muted">Sem {f.semester}</div>
                      </td>
                      <td>${f.amountDue.toLocaleString()}</td>
                      <td>${f.amountPaid.toLocaleString()}</td>
                      <td>
                        <strong>${balance.toLocaleString()}</strong>
                      </td>
                      <td>{f.dueDate}</td>
                      <td>
                        <StatusBadge status={f.status} />
                      </td>
                      <td>
                        <div className="row">
                          {balance > 0 && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setPayModal(f);
                                setPayForm({ amount: balance, method: 'Bank Transfer', note: '' });
                              }}
                            >
                              <CreditCard size={14} />
                              Pay
                            </button>
                          )}
                          {f.transactions?.length > 0 && (
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setReceiptModal(f)}>
                              <Receipt size={14} />
                              Receipts ({f.transactions.length})
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={invoiceModal} title="Create Fee Invoice" onClose={() => setInvoiceModal(false)}>
        <form onSubmit={handleCreateInvoice}>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Student *</label>
              <select className="select" required value={invoiceForm.studentId} onChange={(e) => setInvoiceForm({ ...invoiceForm, studentId: e.target.value })}>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.studentId} — {s.firstName} {s.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Title *</label>
              <input className="input" required value={invoiceForm.title} onChange={(e) => setInvoiceForm({ ...invoiceForm, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <input type="number" min="1" max="12" className="input" value={invoiceForm.semester} onChange={(e) => setInvoiceForm({ ...invoiceForm, semester: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Amount ($)</label>
              <input type="number" min="1" className="input" required value={invoiceForm.amountDue} onChange={(e) => setInvoiceForm({ ...invoiceForm, amountDue: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Due Date</label>
              <input type="date" className="input" required value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={() => setInvoiceModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Invoice
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(payModal)} title="Record Fee Payment" onClose={() => setPayModal(null)}>
        {payModal && (
          <form onSubmit={handlePayment}>
            <div className="stack">
              <div className="muted">
                Invoice: <strong>{payModal.title}</strong> · Remaining Balance:{' '}
                <strong>${(payModal.amountDue - payModal.amountPaid).toLocaleString()}</strong>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Amount ($)</label>
                <input
                  type="number"
                  min="1"
                  max={payModal.amountDue - payModal.amountPaid}
                  className="input"
                  required
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select className="select" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Note</label>
                <input className="input" value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setPayModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(receiptModal)} title="Payment Receipts" onClose={() => setReceiptModal(null)}>
        {receiptModal && (
          <div className="stack">
            <div className="muted">
              Student: <strong>{receiptModal.student?.firstName} {receiptModal.student?.lastName}</strong> ({receiptModal.student?.studentId})
            </div>
            {receiptModal.transactions.map((tx) => (
              <div key={tx._id || tx.receiptNo} style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 10 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>{tx.receiptNo}</strong>
                  <strong style={{ color: 'var(--success)' }}>${tx.amount.toLocaleString()}</strong>
                </div>
                <div className="muted">
                  Date: {tx.date} · Method: {tx.method}
                </div>
                {tx.note && <div className="muted">Note: {tx.note}</div>}
              </div>
            ))}
            <div className="modal-footer no-print">
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={16} />
                Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
