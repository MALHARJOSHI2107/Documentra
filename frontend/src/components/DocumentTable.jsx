import { useNavigate } from 'react-router-dom';
import { Eye, FileText, Clock } from 'lucide-react';
import TagBadge from './TagBadge';
import ConfidenceBar from './ConfidenceBar';

const statusColors = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  reviewed: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  approved: 'bg-green-500/15 text-green-400 border-green-500/30',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const typeIcons = {
  marksheet: '🎓', certificate: '📜', invoice: '🧾', receipt: '🧾',
  id_card: '🪪', contract: '📋', application_form: '📝', unknown: '📄'
};

export default function DocumentTable({ documents }) {
  const navigate = useNavigate();

  if (!documents?.length) {
    return (
      <div className="text-center py-16 text-text-muted">
        <FileText size={40} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm">No documents found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-bg-border text-text-muted text-xs">
            <th className="text-left py-3 px-4 font-medium">Document</th>
            <th className="text-left py-3 px-4 font-medium">Type</th>
            <th className="text-left py-3 px-4 font-medium">Confidence</th>
            <th className="text-left py-3 px-4 font-medium">Tags</th>
            <th className="text-left py-3 px-4 font-medium">Status</th>
            <th className="text-left py-3 px-4 font-medium">Date</th>
            <th className="text-left py-3 px-4 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, i) => (
            <tr
              key={doc._id}
              className="border-b border-bg-border/50 hover:bg-bg-hover/50 transition-colors group"
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{typeIcons[doc.documentType] || '📄'}</span>
                  <div>
                    <div className="font-medium text-text-primary truncate max-w-[200px]">
                      {doc.originalName}
                    </div>
                    <div className="text-text-muted text-xs mt-0.5">
                      {(doc.fileSize / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className="text-text-secondary capitalize text-xs">
                  {doc.documentType?.replace('_', ' ') || 'unknown'}
                </span>
              </td>
              <td className="py-3 px-4 w-32">
                <ConfidenceBar value={doc.confidence || 0} showLabel={false} size="sm" />
                <div className="text-xs text-text-muted mt-1">{doc.confidence || 0}%</div>
              </td>
              <td className="py-3 px-4">
                <div className="flex flex-wrap gap-1">
                  {(doc.tags || []).slice(0, 2).map(tag => (
                    <TagBadge key={tag} tag={tag} />
                  ))}
                </div>
              </td>
              <td className="py-3 px-4">
                <span className={`badge border ${statusColors[doc.status] || statusColors.pending} capitalize`}>
                  {doc.status}
                </span>
              </td>
              <td className="py-3 px-4 text-text-muted text-xs">
                <div className="flex items-center gap-1">
                  <Clock size={10} />
                  {new Date(doc.createdAt).toLocaleDateString()}
                </div>
              </td>
              <td className="py-3 px-4">
                <button
                  onClick={() => navigate(`/documents/${doc._id}`)}
                  className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 transition-opacity"
                >
                  <Eye size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}