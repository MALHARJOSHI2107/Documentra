import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, X, Loader } from 'lucide-react';
import { uploadDocument } from '../utils/api';
import ConfidenceBar from '../components/ConfidenceBar';
import TagBadge from '../components/TagBadge';

export default function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [stage, setStage] = useState('');

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleProcess = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setProgress(0);

    const stages = [
      { msg: '📤 Uploading file...', delay: 0 },
      { msg: '🔍 Running OCR extraction...', delay: 1200 },
      { msg: '🧠 AI Engine classifying...', delay: 2400 },
      { msg: '🏷️ Extracting metadata...', delay: 3200 },
      { msg: '✅ Finalizing...', delay: 4000 },
    ];

    stages.forEach(({ msg, delay }) => {
      setTimeout(() => setStage(msg), delay);
    });

    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('uploadedBy', 'Admin');

      const res = await uploadDocument(formData, setProgress);
      setResult(res.data.document);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setStage('');
    }
  };

  const reset = () => { setFile(null); setResult(null); setError(''); setProgress(0); };

  if (result) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-4">
        <div className="card p-6 border-accent-green/30 bg-accent-green/5">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle size={20} className="text-accent-green" />
            <div>
              <h2 className="font-semibold text-text-primary">Document Processed Successfully</h2>
              <p className="text-text-muted text-xs">AI extraction complete</p>
            </div>
          </div>

          {/* Result Overview */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-bg-secondary rounded-lg p-3">
              <div className="text-text-muted text-xs mb-1">Document Type</div>
              <div className="text-text-primary font-medium capitalize">
                {result.documentType?.replace('_', ' ')}
              </div>
            </div>
            <div className="bg-bg-secondary rounded-lg p-3">
              <div className="text-text-muted text-xs mb-1">Status</div>
              <div className="text-accent-amber font-medium capitalize">{result.status}</div>
            </div>
          </div>

          <div className="mb-4">
            <ConfidenceBar value={result.confidence || 0} />
          </div>

          {/* Metadata */}
          {Object.keys(result.metadata || {}).length > 0 && (
            <div className="bg-bg-secondary rounded-lg p-4 mb-4">
              <div className="text-text-muted text-xs uppercase tracking-wider mb-3">Extracted Metadata</div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(result.metadata).map(([k, v]) => (
                  <div key={k}>
                    <div className="text-text-muted text-[10px] capitalize">
                      {k.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-text-primary text-sm font-medium truncate">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {result.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {result.tags.map(t => <TagBadge key={t} tag={t} />)}
            </div>
          )}

          {result.extractionNotes && (
            <div className="text-text-muted text-xs bg-amber-500/5 border border-amber-500/20 rounded p-2">
              ⚠️ {result.extractionNotes}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => navigate(`/documents/${result._id}`)} className="btn-primary flex-1 justify-center">
              View Full Document
            </button>
            <button onClick={reset} className="btn-ghost border border-bg-border">
              Upload Another
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl space-y-4">
      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`card p-10 border-2 border-dashed transition-all cursor-pointer text-center
          ${dragging ? 'border-accent-purple bg-accent-purple/5' : 'border-bg-border hover:border-accent-purple/50'}`}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.tif,.tiff,image/jpeg,image/png,image/tiff"
          className="hidden"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <div className="w-14 h-14 rounded-xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center mx-auto mb-4">
          <UploadIcon size={24} className="text-accent-purple" />
        </div>
        <h3 className="text-text-primary font-medium mb-1">
          {file ? file.name : 'Drop your document here'}
        </h3>
        <p className="text-text-muted text-sm">
          {file ? `${(file.size / 1024).toFixed(1)} KB — Ready to process` : 'Supports scanned image documents (JPG / PNG / TIFF) up to 10MB'}
        </p>
        {file && (
          <button
            onClick={(e) => { e.stopPropagation(); setFile(null); }}
            className="mt-3 text-text-muted hover:text-accent-red text-xs flex items-center gap-1 mx-auto"
          >
            <X size={12} /> Remove
          </button>
        )}
      </motion.div>

      {/* Supported types info */}
      <div className="card p-4">
        <div className="text-text-muted text-xs uppercase tracking-wider mb-3">AI Engine can classify</div>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {['🎓 Marksheet', '📜 Certificate', '🧾 Invoice', '🪪 ID Card', '📋 Contract', '📝 Form', '🧾 Receipt', '📄 Other'].map(t => (
            <div key={t} className="bg-bg-secondary rounded-lg p-2 text-text-secondary">{t}</div>
          ))}
        </div>
      </div>

      {/* Upload Button */}
      {file && !uploading && (
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleProcess}
          className="btn-primary w-full justify-center py-3 text-base shadow-glow"
        >
          <UploadIcon size={16} />
          Process with AI Engine
        </motion.button>
      )}

      {/* Progress */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <Loader size={16} className="text-accent-purple animate-spin" />
              <span className="text-text-secondary text-sm">{stage || 'Processing...'}</span>
            </div>
            <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent-purple rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="text-text-muted text-xs mt-1">{progress}% complete</div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="card p-4 border-accent-red/30 bg-accent-red/5 flex items-center gap-2 text-accent-red text-sm">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </div>
  );
}