import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Upload, FileText, BarChart3,
  Settings, ScrollText, Zap, ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/upload', icon: Upload, label: 'Upload Document' },
  { path: '/documents', icon: FileText, label: 'Documents' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/audit', icon: ScrollText, label: 'Audit Log' },
  { path: '/admin', icon: Settings, label: 'Admin Config' },
];

export default function Sidebar() {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="w-60 flex-shrink-0 bg-bg-secondary border-r border-bg-border flex flex-col"
    >
      {/* Logo */}
      <div className="p-5 border-b border-bg-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent-purple flex items-center justify-center shadow-glow">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-text-primary tracking-tight text-sm">DOCUMENTRA</div>
            <div className="text-text-muted text-[10px] uppercase tracking-widest">Document AI Platform</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        <div className="text-text-muted text-[10px] uppercase tracking-widest px-3 py-2 font-medium">
          Navigation
        </div>
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={16} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={12} className="opacity-30" />
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-bg-border">
        <div className="bg-accent-purple/10 border border-accent-purple/20 rounded-lg p-3">
          <div className="text-[11px] text-accent-purpleLight font-medium mb-1">AI Engine Active</div>
          <div className="text-text-muted text-[10px]">Rule-based classifier + OCR pipeline running</div>
          <div className="mt-2 h-1 bg-bg-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent-purple rounded-full"
              initial={{ width: 0 }}
              animate={{ width: '78%' }}
              transition={{ delay: 1, duration: 1.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>
    </motion.aside>
  );
}