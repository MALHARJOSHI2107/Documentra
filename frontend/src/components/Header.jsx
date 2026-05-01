import { useLocation } from 'react-router-dom';
import { Bell, Search, User } from 'lucide-react';

const titles = {
  '/dashboard': { title: 'Dashboard', sub: 'Overview of document processing activity' },
  '/upload': { title: 'Upload Document', sub: 'Add new documents to the processing pipeline' },
  '/documents': { title: 'Documents', sub: 'Browse, search, and manage processed documents' },
  '/analytics': { title: 'Analytics', sub: 'Performance metrics and processing insights' },
  '/audit': { title: 'Audit Log', sub: 'Complete trail of all platform actions' },
  '/admin': { title: 'Admin Config', sub: 'Widget configuration and system settings' },
};

export default function Header() {
  const { pathname } = useLocation();
  const key = Object.keys(titles).find(k => pathname.startsWith(k)) || '/dashboard';
  const { title, sub } = titles[key];

  return (
    <header className="bg-bg-secondary border-b border-bg-border px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
        <p className="text-text-muted text-xs mt-0.5">{sub}</p>
      </div>
      <div className="flex items-center gap-2">
        <button className="btn-ghost p-2 relative">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent-purple rounded-full" />
        </button>
        <div className="flex items-center gap-2.5 ml-2 pl-3 border-l border-bg-border">
          <div className="w-8 h-8 rounded-full bg-accent-purple/20 border border-accent-purple/30 flex items-center justify-center">
            <User size={14} className="text-accent-purpleLight" />
          </div>
          <div>
            <div className="text-sm font-medium text-text-primary">Admin</div>
            <div className="text-[10px] text-text-muted">admin@documentra.ai</div>
          </div>
        </div>
      </div>
    </header>
  );
}