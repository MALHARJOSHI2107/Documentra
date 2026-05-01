import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { getAnalyticsSummary, getConfidenceDistribution } from '../utils/api';

const COLORS = ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];
const tooltipStyle = { backgroundColor: '#13131f', border: '1px solid #1e1e30', borderRadius: '8px', fontSize: '12px' };

export default function Analytics() {
  const { data: summary } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: () => getAnalyticsSummary().then(r => r.data)
  });

  const { data: confDist } = useQuery({
    queryKey: ['confidence-distribution'],
    queryFn: () => getConfidenceDistribution().then(r => r.data)
  });

  const ChartCard = ({ title, sub, children, delay = 0 }) => (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="card p-5"
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
        <p className="text-text-muted text-xs">{sub}</p>
      </div>
      {children}
    </motion.div>
  );

  return (
    <div className="space-y-4 max-w-7xl">
      {/* Status Distribution */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: summary?.total ?? 0, color: '#7c3aed' },
          { label: 'Pending', value: summary?.pending ?? 0, color: '#f59e0b' },
          { label: 'Approved', value: summary?.approved ?? 0, color: '#10b981' },
          { label: 'Rejected', value: summary?.rejected ?? 0, color: '#ef4444' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="card p-4 text-center"
          >
            <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
            <div className="text-text-muted text-xs mt-1">{item.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Upload Trend */}
        <ChartCard title="Daily Upload Volume" sub="Number of documents uploaded per day" delay={0.1}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={summary?.recentTrend || []}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="uploads" stroke="#7c3aed" strokeWidth={2} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Confidence Trend */}
        <ChartCard title="Avg Confidence Score Trend" sub="AI accuracy over time" delay={0.15}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={summary?.recentTrend || []}>
              <XAxis dataKey="date" tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="confidence" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Type Breakdown Bar */}
        <ChartCard title="Document Type Distribution" sub="Count by document category" delay={0.2}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={summary?.typeBreakdown || []}>
              <XAxis dataKey="name" tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#7c3aed" radius={[4, 4, 0, 0]}>
                {(summary?.typeBreakdown || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Confidence Distribution */}
        <ChartCard title="Confidence Score Distribution" sub="How confident the AI is across documents" delay={0.25}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={confDist || []}>
              <XAxis dataKey="range" tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b8aa8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Processing Status Distribution */}
        <ChartCard title="Processing Status Distribution" sub="Pending/reviewed/approved/rejected mix" delay={0.3}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={summary?.statusDistribution || []} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={2}>
                {(summary?.statusDistribution || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#8b8aa8' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}