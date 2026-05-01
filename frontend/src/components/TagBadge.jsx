const tagColors = {
  'marksheet': 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  'invoice': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'certificate': 'bg-green-500/15 text-green-400 border-green-500/30',
  'id card': 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  'receipt': 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  'contract': 'bg-red-500/15 text-red-400 border-red-500/30',
  'financial': 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  'educational': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  'government': 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  'default': 'bg-text-muted/10 text-text-secondary border-bg-border',
};

export default function TagBadge({ tag }) {
  const colorClass = tagColors[tag.toLowerCase()] || tagColors.default;
  return (
    <span className={`badge border ${colorClass} capitalize`}>
      {tag}
    </span>
  );
}