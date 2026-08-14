// Fraud Detection Page — transaction input form + CSV upload
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { MdUploadFile, MdClear, MdSearch, MdDownload, MdSwapHoriz } from 'react-icons/md';
import AppLayout from '../components/layout/AppLayout';
import { predictTransaction, predictBatch } from '../utils/api';

const DEFAULT_FORM = {
  Time: 0, Amount: 149.62,
  V1: -1.36, V2: -0.07, V3: 2.54, V4: 1.38, V5: -0.34,
  V6: 0.46, V7: 0.24, V8: 0.10, V9: 0.36, V10: 0.09,
  V11: -0.55, V12: -0.62, V13: -0.99, V14: -0.31, V15: 1.47,
  V16: -0.47, V17: 0.21, V18: 0.03, V19: 0.40, V20: 0.25,
  V21: -0.02, V22: 0.28, V23: -0.11, V24: 0.07, V25: 0.13,
  V26: -0.19, V27: 0.13, V28: -0.02,
};

const FRAUD_SAMPLE = {
  Time: 406, Amount: 2.69,
  V1: -2.31, V2: 1.95, V3: -1.61, V4: 3.99, V5: -0.52,
  V6: -1.43, V7: -2.77, V8: 0.84, V9: -1.70, V10: -3.54,
  V11: 3.89, V12: -3.20, V13: -0.18, V14: -7.29, V15: 0.47,
  V16: -1.65, V17: -2.89, V18: 0.43, V19: 0.46, V20: 0.43,
  V21: -0.06, V22: -0.21, V23: -0.23, V24: 0.08, V25: 0.07,
  V26: 0.25, V27: 0.14, V28: 0.07,
};

const vFeatures = Array.from({ length: 28 }, (_, i) => `V${i + 1}`);

export default function DetectPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('form'); // 'form' | 'csv'
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [batchResults, setBatchResults] = useState(null);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await predictTransaction(formData);
      navigate('/result', { state: { result: res.data, features: formData } });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFormData(DEFAULT_FORM);
    setBatchResults(null);
  };

  const loadFraudSample = () => {
    setFormData(FRAUD_SAMPLE);
    toast('Loaded fraud sample transaction', { icon: '⚠️' });
  };

  const loadLegitSample = () => {
    setFormData(DEFAULT_FORM);
    toast('Loaded legitimate sample transaction', { icon: '✅' });
  };

  // CSV Dropzone
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setLoading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      const res = await predictBatch(formDataUpload);
      setBatchResults(res.data);
      toast.success(`Batch complete: ${res.data.fraud_count} fraud detected out of ${res.data.total}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Batch prediction failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
  });

  const downloadBatchCSV = () => {
    if (!batchResults) return;
    const rows = batchResults.results.map((r, i) => ({
      '#': i + 1,
      prediction: r.prediction,
      confidence: r.confidence,
      fraud_probability: r.fraud_probability,
      risk_level: r.risk_level,
    }));
    const headers = Object.keys(rows[0]).join(',');
    const csv = [headers, ...rows.map(r => Object.values(r).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch_results_${batchResults.batch_id}.csv`;
    a.click();
  };

  return (
    <AppLayout title="Fraud Detection">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Transaction <span className="gradient-text">Analysis</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Enter transaction details or upload a CSV file for batch analysis
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 p-1 rounded-xl mb-6 w-fit" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)' }}>
          <button
            onClick={() => setMode('form')}
            className="px-6 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: mode === 'form' ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'transparent',
              color: mode === 'form' ? 'white' : 'var(--text-secondary)',
            }}
          >
            Manual Input
          </button>
          <button
            onClick={() => setMode('csv')}
            className="px-6 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: mode === 'csv' ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'transparent',
              color: mode === 'csv' ? 'white' : 'var(--text-secondary)',
            }}
          >
            CSV Upload
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'form' ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Sample Buttons */}
              <div className="flex gap-3 mb-6">
                <button onClick={loadLegitSample} className="btn-success text-sm px-4 py-2">
                  Load Legitimate Sample
                </button>
                <button onClick={loadFraudSample} className="btn-danger text-sm px-4 py-2">
                  Load Fraud Sample ⚠️
                </button>
              </div>

              {/* Form */}
              <div className="glass-card p-6">
                {/* Basic Fields */}
                <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                  Transaction Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Time (seconds elapsed)
                    </label>
                    <input
                      type="number"
                      className="input-field"
                      value={formData.Time}
                      onChange={(e) => handleChange('Time', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Amount (USD) <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="number"
                      className="input-field"
                      value={formData.Amount}
                      onChange={(e) => handleChange('Amount', e.target.value)}
                      placeholder="0.00"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* V1-V28 Features */}
                <h3 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                  PCA Features (V1 — V28)
                  <span className="text-xs font-normal ml-2" style={{ color: 'var(--text-secondary)' }}>
                    Anonymized for privacy
                  </span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
                  {vFeatures.map((feat) => (
                    <div key={feat}>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {feat}
                      </label>
                      <input
                        type="number"
                        className="input-field py-2 text-sm"
                        value={formData[feat] ?? 0}
                        onChange={(e) => handleChange(feat, e.target.value)}
                        step="0.01"
                      />
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handlePredict}
                    disabled={loading}
                    className="btn-primary flex items-center gap-2 px-8 py-3"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <MdSearch size={18} />
                    )}
                    {loading ? 'Analyzing...' : 'Detect Fraud'}
                  </button>
                  <button onClick={handleClear} className="btn-ghost flex items-center gap-2 px-6 py-3">
                    <MdClear size={18} /> Clear
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="csv"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Dropzone */}
              <div
                {...getRootProps()}
                className="glass-card p-16 text-center cursor-pointer transition-all"
                style={{
                  border: `2px dashed ${isDragActive ? '#3b82f6' : 'var(--border-glass)'}`,
                  background: isDragActive ? 'rgba(59,130,246,0.06)' : 'var(--bg-card)',
                }}
              >
                <input {...getInputProps()} />
                <MdUploadFile size={48} className="mx-auto mb-4" style={{ color: isDragActive ? '#3b82f6' : 'var(--text-secondary)' }} />
                <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                  {isDragActive ? 'Drop CSV here!' : 'Drop your CSV file here'}
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  or <span style={{ color: '#3b82f6' }}>click to browse</span> · CSV with Time, Amount, V1-V28 columns
                </p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                  Max 500 rows per batch
                </p>
              </div>

              {/* Batch Results */}
              {loading && (
                <div className="glass-card p-8 mt-6 text-center">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p style={{ color: 'var(--text-secondary)' }}>Analyzing batch transactions...</p>
                </div>
              )}

              {batchResults && !loading && (
                <motion.div
                  className="glass-card p-6 mt-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                      Batch Results — ID: {batchResults.batch_id}
                    </h3>
                    <button onClick={downloadBatchCSV} className="btn-ghost flex items-center gap-2 text-sm px-4 py-2">
                      <MdDownload size={16} /> Download CSV
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                    <div className="glass-card p-4 text-center">
                      <div className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{batchResults.total}</div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Total</div>
                    </div>
                    <div className="glass-card p-4 text-center">
                      <div className="text-2xl font-black" style={{ color: '#ef4444' }}>{batchResults.fraud_count}</div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Fraud</div>
                    </div>
                    <div className="glass-card p-4 text-center">
                      <div className="text-2xl font-black" style={{ color: '#10b981' }}>{batchResults.legitimate_count}</div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Legitimate</div>
                    </div>
                    <div className="glass-card p-4 text-center">
                      <div className="text-2xl font-black gradient-text-danger">{batchResults.fraud_percentage}%</div>
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Fraud Rate</div>
                    </div>
                  </div>

                  {/* Results mini-table */}
                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Prediction</th>
                          <th>Confidence</th>
                          <th>Risk Level</th>
                          <th>Fraud Prob.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {batchResults.results.slice(0, 20).map((r, i) => (
                          <tr key={i}>
                            <td style={{ color: 'var(--text-secondary)' }}>{i + 1}</td>
                            <td>
                              <span className={`badge ${r.prediction === 'Fraud' ? 'badge-fraud' : 'badge-legit'}`}>
                                {r.prediction === 'Fraud' ? '⚠️' : '✅'} {r.prediction}
                              </span>
                            </td>
                            <td style={{ color: 'var(--text-primary)' }}>{r.confidence.toFixed(1)}%</td>
                            <td>
                              <span className={`badge badge-${r.risk_level.toLowerCase()}`}>
                                {r.risk_level}
                              </span>
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>
                              {(r.fraud_probability * 100).toFixed(2)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {batchResults.results.length > 20 && (
                      <p className="text-xs text-center mt-2" style={{ color: 'var(--text-secondary)' }}>
                        Showing 20 of {batchResults.results.length} results · Download CSV for full data
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
