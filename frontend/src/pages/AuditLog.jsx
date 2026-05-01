import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ScrollText, RefreshCw, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { getAuditLogs } from '../utils/api';

const levelConfig = {
  info: { icon: Info, color: 'text-accent-blue', bg: 'bg-accent-blue/10 border-accent-blue/20' },
  success: { icon: CheckCircle, color: 'text-accent-green', bg: 'bg-accent-green/10 border-accent-green/20' },
  warning: { icon: AlertTriangle, color: 'text-accent-amber', bg: 'bg-accent-amber/10 border-accent-amber/20' },
  error: { icon: XCircle, color: 'text-accent-red', bg: 'bg-accent-red/10 border-accent-red/20' },
};

export default function AuditLog() {
  const [level, setLevel] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['audit-logs', level, page],
    queryFn: () => getAuditLogs({ level, page, limit: 25 }).then(r => r.data)
  });

  return (
    <div className="max-w-4xl space-y-4">
      {/* Filters */}
      <div className="card p-4 flex items-center gap-3">
        <ScrollText size={14} className="text-accent-purple" />
        <div className="flex gap-2 flex-1">
          {['all', 'info', 'success', 'warning', 'error'].map(l => (
            <button
              key={l}
              onClick={() => { setLevel(l); setPage(1); }}
              className={`text-xs px-3 py-1.5 rounded-lg border capitalize transition-all ${
                level === l
                  ? 'bg-accent-purple/20 border-accent-purple/30 text-accent-purpleLight'
                  : 'border-bg-border text-text-muted hover:text-text-primary hover:border-text-muted'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <button onClick={() => refetch()} className="btn-ghost p-1.5">
          <RefreshCw size={13} />
        </button>
        {data?.total !== undefined && (
          <span className="text-text-muted text-xs">{data.total} entries</span>
        )}
      </div>

      {/* Log Entries */}
      <div className="card divide-y divide-bg-border">
        {isLoading ? (
          <div className="py-12 text-center text-text-muted text-sm">Loading audit trail...</div>
        ) : !data?.logs?.length ? (
          <div className="py-12 text-center text-text-muted text-sm">No audit logs yet</div>
        ) : data.logs.map((log, i) => {
          const cfg = levelConfig[log.level] || levelConfig.info;
          const Icon = cfg.icon;
          return (
            <motion.div
              key={log._id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3 p-4 hover:bg-bg-hover/30 transition-colors"
            >
              <div className={`mt-0.5 p-1.5 rounded-lg border ${cfg.bg}`}>
                <Icon size={12} className={cfg.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-primary text-sm font-medium">{log.action?.replace(/_/g, ' ')}</span>
                  <span className="text-text-muted text-[10px] font-mono flex-shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
                {log.documentName && (
                  <div className="text-text-muted text-xs mt-0.5">📄 {log.documentName}</div>
                )}
                {log.details && (
                  <div className="text-text-secondary text-xs mt-1">{log.details}</div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}