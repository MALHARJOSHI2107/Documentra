import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, RefreshCw } from 'lucide-react';
import DocumentTable from '../components/DocumentTable';
import { getDocuments } from '../utils/api';

const docTypes = ['all', 'marksheet', 'certificate', 'invoice', 'receipt', 'id_card', 'contract', 'application_form', 'unknown'];
const statuses = ['all', 'pending', 'reviewed', 'approved', 'rejected'];

export default function Documents() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['documents', search, type, status, page],
    queryFn: () => getDocuments({ search, type, status, page, limit: 15 }).then(r => r.data),
    keepPreviousData: true
  });

  return (
    <div className="space-y-4 max-w-7xl">
      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            className="input pl-9 text-sm"
            placeholder="Search documents, names, vendors..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input text-sm w-40"
          value={type}
          onChange={(e) => { setType(e.target.value); setPage(1); }}
        >
          {docTypes.map(t => (
            <option key={t} value={t}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</option>
          ))}
        </select>
        <select
          className="input text-sm w-36"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          {statuses.map(s => (
            <option key={s} value={s}>{s === 'all' ? 'All Status' : s}</option>
          ))}
        </select>
        <button onClick={() => refetch()} className="btn-ghost p-2">
          <RefreshCw size={14} />
        </button>
        {data?.total !== undefined && (
          <span className="text-text-muted text-xs ml-auto">{data.total} total</span>
        )}
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? (
          <div className="py-12 text-center text-text-muted text-sm">Loading...</div>
        ) : (
          <DocumentTable documents={data?.documents || []} />
        )}
      </div>

      {/* Pagination */}
      {data?.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded text-xs font-medium transition-colors
                ${p === page ? 'bg-accent-purple text-white' : 'btn-ghost'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}