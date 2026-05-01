import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, sub, color = 'purple', trend, delay = 0 }) {
  const colors = {
    purple: { bg: 'bg-accent-purple/10', border: 'border-accent-purple/20', icon: 'text-accent-purple', val: 'text-accent-purpleLight' },
    green: { bg: 'bg-accent-green/10', border: 'border-accent-green/20', icon: 'text-accent-green', val: 'text-accent-green' },
    blue: { bg: 'bg-accent-blue/10', border: 'border-accent-blue/20', icon: 'text-accent-blue', val: 'text-accent-blue' },
    amber: { bg: 'bg-accent-amber/10', border: 'border-accent-amber/20', icon: 'text-accent-amber', val: 'text-accent-amber' },
  };
  const c = colors[color] || colors.purple;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={`card p-5 border ${c.border} ${c.bg}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center`}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${trend >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className={`text-2xl font-bold ${c.val} mb-1`}>{value}</div>
      <div className="text-text-primary text-sm font-medium">{label}</div>
      {sub && <div className="text-text-muted text-xs mt-0.5">{sub}</div>}
    </motion.div>
  );
}