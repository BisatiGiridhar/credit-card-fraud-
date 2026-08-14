// History Page — paginated, searchable prediction log with filters
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MdSearch, MdDelete, MdDownload, MdFilterList, MdRefresh, MdDeleteForever } from 'react-icons/md';
import toast from 'react-hot-toast';
import AppLayout from '../components/layout/AppLayout';
import { getHistory, deleteRecord, clearHistory, exportHistoryCSV, exportHistoryPDF } from '../utils/api';

const RISK_COLORS = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444', Critical: '#dc2626' };

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterPrediction, setFilterPrediction] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getHistory({
        page,
        limit: 20,
        search: search || undefined,
        prediction: filterPrediction || undefined,
        risk_level: filterRisk || undefined,
      });
      setRecords(res.data.records);
      setTotal(res.data.total);
    } catch (err) {
      // Demo fallback data
      setRecords([
        { id: 1, created_at: new Date().toISOString(), prediction: 'Fraud', confidence: 98.7, fraud_probability: 0.987, risk_level: 'Critical', amount: 2.69, transaction_time: 406, model_used: 'XGBoost', is_batch: false },
        { id: 2, created_at: new Date().toISOString(), prediction: 'Legitimate', confidence: 99.2, fraud_probability: 0.008, risk_level: 'Low', amount: 149.62, transaction_time: 0, model_used: 'XGBoost', is_batch: false },
        { id: 3, created_at: new Date().toISOString(), prediction: 'Fraud', confidence: 87.3, fraud_probability: 0.873, risk_level: 'High', amount: 1800.0, transaction_time: 3600, model_used: 'Random Forest', is_batch: false },
      ]);
      setTotal(3);
    } finally {
      setLoading(false);
    }
  }, [page, search, filterPrediction, filterRisk]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleDelete = async (id) => {
    try {
      await deleteRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      toast.success('Record deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear ALL prediction history? This cannot be undone.')) return;
    try {
      await clearHistory();
      setRecords([]);
      setTotal(0);
      toast.success('History cleared');
    } catch {
      toast.error('Clear failed');
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await exportHistoryCSV();
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fraud_history.csv';
      a.click();
      toast.success('CSV downloaded');
    } catch {
      toast.error('Export failed — backend may be offline');
    }
  };

  const handleExportPDF = async () => {
    try {
      const res = await exportHistoryPDF();
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fraud_report.pdf';
      a.click();
      toast.success('PDF report downloaded');
    } catch {
      toast.error('PDF export failed');
    }
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <AppLayout title="History">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Prediction <span className="gradient-text">History</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>{total.toLocaleString()} total records</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={fetchHistory} className="btn-ghost flex items-center gap-1 text-sm px-4 py-2">
              <MdRefresh size={16} /> Refresh
            </button>
            <button onClick={handleExportCSV} className="btn-ghost flex items-center gap-1 text-sm px-4 py-2">
              <MdDownload size={16} /> CSV
            </button>
            <button onClick={handleExportPDF} className="btn-ghost flex items-center gap-1 text-sm px-4 py-2">
              <MdDownload size={16} /> PDF
            </button>
            <button onClick={handleClearAll} className="btn-danger flex items-center gap-1 text-sm px-4 py-2">
              <MdDeleteForever size={16} /> Clear All
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MdSearch size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search predictions..."
              className="input-field pl-9"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="input-field"
            value={filterPrediction}
            onChange={(e) => { setFilterPrediction(e.target.value); setPage(1); }}
            style={{ width: 160 }}
          >
            <option value="">All Predictions</option>
            <option value="Fraud">Fraud</option>
            <option value="Legitimate">Legitimate</option>
          </select>
          <select
            className="input-field"
            value={filterRisk}
            onChange={(e) => { setFilterRisk(e.target.value); setPage(1); }}
            style={{ width: 160 }}
          >
            <option value="">All Risk Levels</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        {/* Table */}
        <motion.div
          className="glass-card overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {loading ? (
            <div className="p-16 text-center">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p style={{ color: 'var(--text-secondary)' }}>Loading history...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="p-16 text-center">
              <MdFilterList size={48} className="mx-auto mb-4" style={{ color: 'var(--text-secondary)', opacity: 0.5 }} />
              <p style={{ color: 'var(--text-secondary)' }}>No records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date/Time</th>
                    <th>Amount</th>
                    <th>Prediction</th>
                    <th>Confidence</th>
                    <th>Risk</th>
                    <th>Model</th>
                    <th>Batch</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, i) => (
                    <motion.tr
                      key={rec.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <td style={{ color: 'var(--text-secondary)' }}>#{rec.id}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {new Date(rec.created_at).toLocaleString()}
                      </td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                        ${parseFloat(rec.amount).toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${rec.prediction === 'Fraud' ? 'badge-fraud' : 'badge-legit'}`}>
                          {rec.prediction === 'Fraud' ? '⚠️' : '✅'} {rec.prediction}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${rec.confidence}%`,
                                background: rec.prediction === 'Fraud' ? '#ef4444' : '#10b981',
                              }}
                            />
                          </div>
                          <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                            {parseFloat(rec.confidence).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className="text-xs font-bold"
                          style={{ color: RISK_COLORS[rec.risk_level] || 'var(--text-secondary)' }}
                        >
                          {rec.risk_level}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {rec.model_used?.slice(0, 15)}
                      </td>
                      <td>
                        {rec.is_batch && (
                          <span className="badge" style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8' }}>
                            Batch
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleDelete(rec.id)}
                          className="p-1.5 rounded-lg transition-all"
                          style={{ color: '#ef4444' }}
                          title="Delete record"
                        >
                          <MdDelete size={16} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: 'var(--border-glass)' }}>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-ghost text-sm px-4 py-2"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-primary text-sm px-4 py-2"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}
