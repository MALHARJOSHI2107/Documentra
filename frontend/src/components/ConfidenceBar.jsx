import { motion } from 'framer-motion';

export default function ConfidenceBar({ value, showLabel = true, size = 'md' }) {
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#7c3aed' : value >= 40 ? '#f59e0b' : '#ef4444';
  const label = value >= 80 ? 'High' : value >= 60 ? 'Medium' : value >= 40 ? 'Low' : 'Very Low';
  const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2' };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-text-muted">Confidence</span>
          <span className="text-xs font-mono font-medium" style={{ color }}>
            {value}% — {label}
          </span>
        </div>
      )}
      <div className={`w-full ${heights[size]} bg-bg-border rounded-full overflow-hidden`}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        />
      </div>
    </div>
  );
}