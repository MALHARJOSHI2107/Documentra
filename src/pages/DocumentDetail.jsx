import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Tag, Shield, Clock, Edit2, Check, X } from 'lucide-react';
import { useState } from 'react';
import { getDocument, updateDocument } from '../utils/api';
import ConfidenceBar from '../components/ConfidenceBar';
import TagBadge from '../components/TagBadge';

export default function DocumentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editStatus, setEditStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  const { data: doc, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: () => getDocument(id).then(r => r.data)
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateDocument(id, data),
    onSuccess: () => {
      qc.invalidateQueries(['document', id]);
      setEditStatus(false);
    }
  });

  if (isLoading) return <div className="text-text-muted text-sm">Loading...</div>;
  if (!doc) return <div className="text-text-muted text-sm">Document not found</div>;

  return (
    <div className="max-w-3xl space-y-4">
      <button onClick={() => navigate(-1)} className="btn-ghost flex items-center gap-2 text-sm">
        <ArrowLeft size={14} /> Back
      </button>

      {/* Header Card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center text-xl">
              {doc.documentType === 'marksheet' ? '🎓' : doc.documentType === 'invoice' ? '🧾' :
               doc.documentType === 'certificate' ? '📜' : doc.documentType === 'id_card' ? '🪪' :
               doc.documentType === 'contract' ? '📋' : '📄'}
            </div>
            <div>
              <h2 className="font-semibold text-text-primary">{doc.originalName}</h2>
              <p className="text-text-muted text-xs mt-0.5 capitalize">
                {doc.documentType?.replace('_', ' ')} · {(doc.fileSize / 1024).toFixed(1)} KB · {doc.fileType?.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {editStatus ? (
              <>
                <select
                  className="input text-xs py-1 px-2 w-32"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {['pending', 'reviewed', 'approved', 'rejected'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button onClick={() => updateMutation.mutate({ status: newStatus })} className="p-1.5 text-accent-green hover:bg-accent-green/10 rounded">
                  <Check size={14} />
                </button>
                <button onClick={() => setEditStatus(false)} className="p-1.5 text-text-muted hover:bg-bg-hover rounded">
                  <X size={14} />
                </button>
              </>
            ) : (
              <button
                onClick={() => { setNewStatus(doc.status); setEditStatus(true); }}
                className="btn-ghost text-xs flex items-center gap-1"
              >
                <Edit2 size={12} /> Edit Status
              </button>
            )}
          </div>
        </div>

        <ConfidenceBar value={doc.confidence || 0} />

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-bg-secondary rounded-lg p-3">
            <div className="text-text-muted text-xs mb-1">Status</div>
            <div className="text-text-primary font-medium capitalize text-sm">{doc.status}</div>
          </div>
          <div className="bg-bg-secondary rounded-lg p-3">
            <div className="text-text-muted text-xs mb-1">Priority</div>
            <div className="text-text-primary font-medium capitalize text-sm">{doc.priority}</div>
          </div>
          <div className="bg-bg-secondary rounded-lg p-3">
            <div className="text-text-muted text-xs mb-1">Uploaded By</div>
            <div className="text-text-primary font-medium text-sm">{doc.uploadedBy}</div>
          </div>
        </div>
      </motion.div>

      {/* Metadata */}
      {Object.keys(doc.metadata || {}).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Shield size={14} className="text-accent-purple" /> Extracted Metadata
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(doc.metadata).map(([k, v]) => (
              <div key={k} className="bg-bg-secondary rounded-lg p-3">
                <div className="text-text-muted text-[10px] uppercase tracking-wide mb-1">
                  {k.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-text-primary text-sm font-medium font-mono">{v}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Tags */}
      {doc.tags?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
            <Tag size={14} className="text-accent-green" /> Auto-generated Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {doc.tags.map(t => <TagBadge key={t} tag={t} />)}
          </div>
        </motion.div>
      )}

      {/* Raw OCR Text */}
      {doc.rawText && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
            <FileText size={14} className="text-accent-blue" /> Raw OCR Text
          </h3>
          <pre className="text-text-secondary text-xs font-mono whitespace-pre-wrap bg-bg-secondary rounded-lg p-4 max-h-60 overflow-y-auto">
            {doc.rawText || 'No text extracted'}
          </pre>
        </motion.div>
      )}

      {/* Notes */}
      {doc.extractionNotes && (
        <div className="card p-4 border-amber-500/20 bg-amber-500/5 text-amber-400 text-sm">
          ⚠️ AI Engine Notes: {doc.extractionNotes}
        </div>
      )}

      {/* Timestamps */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="card p-4">
        <div className="flex items-center gap-2 text-text-muted text-xs">
          <Clock size={12} />
          Created: {new Date(doc.createdAt).toLocaleString()} ·
          Updated: {new Date(doc.updatedAt).toLocaleString()}
        </div>
      </motion.div>
    </div>
  );
}