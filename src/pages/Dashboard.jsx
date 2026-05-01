import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FileText, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import StatCard from '../components/StatCard';
import DocumentTable from '../components/DocumentTable';
import { getAdminConfig, getAnalyticsSummary, getRecentDocuments } from '../utils/api';

const PIE_COLORS = ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];

export default function Dashboard() {
  const { data: adminConfig } = useQuery({
    queryKey: ['admin-config'],
    queryFn: () => getAdminConfig().then(r => r.data)
  });

  const { data: analytics } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: () => getAnalyticsSummary().then(r => r.data)
  });

  const { data: recent } = useQuery({
    queryKey: ['recent-documents'],
    queryFn: () => getRecentDocuments().then(r => r.data)
  });

  const widgetState = Object.fromEntries(
    (adminConfig?.dashboardWidgets || []).map((w) => [w.id, w.visible])
  );
  const isVisible = (id) => widgetState[id] !== false;

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isVisible('total_docs') && (
          <StatCard icon={FileText} label="Total Documents" value={analytics?.total ?? '—'} sub="All time" color="purple" delay={0} />
        )}
        {isVisible('pending_review') && (
          <StatCard icon={Clock} label="Pending Review" value={analytics?.pending ?? '—'} sub="Awaiting action" color="amber" delay={0.08} />
        )}
        {isVisible('approved_today') && (
          <StatCard icon={CheckCircle} label="Approved" value={analytics?.approved ?? '—'} sub="Processed" color="green" delay={0.16} />
        )}
        {isVisible('avg_confidence') && (
          <StatCard icon={TrendingUp} label="Avg Confidence" value={analytics?.avgConfidence ? `${analytics.avgConfidence}%` : '—'} sub="AI accuracy" color="blue" delay={0.24} />
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Upload Trend */}
        {isVisible('upload_trend') && <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-5 col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Upload Trend</h3>
              <p className="text-text-muted text-xs">Last 30 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={analytics?.recentTrend || []}>
              <defs>
                <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#13131f', border: '1px solid #1e1e30', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#f1f0ff' }}
              />
              <Area type="monotone" dataKey="uploads" stroke="#7c3aed" strokeWidth={2} fill="url(#uploadGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>}

        {/* Type Breakdown */}
        {isVisible('type_breakdown') && <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="card p-5"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-text-primary">Document Types</h3>
            <p className="text-text-muted text-xs">Breakdown by category</p>
          </div>
          {analytics?.typeBreakdown?.length ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={analytics.typeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {analytics.typeBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#13131f', border: '1px solid #1e1e30', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#8b8aa8' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-text-muted text-sm">
              Upload documents to see breakdown
            </div>
          )}
        </motion.div>}
      </div>

      {/* Recent Documents Table */}
      {isVisible('recent_uploads') && <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="card"
      >
        <div className="p-5 border-b border-bg-border flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Recent Documents</h3>
            <p className="text-text-muted text-xs">Latest processed entries</p>
          </div>
        </div>
        <DocumentTable documents={recent || []} />
      </motion.div>}
    </div>
  );
}