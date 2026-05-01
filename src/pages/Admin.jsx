import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Settings, Eye, EyeOff, Save, Database } from 'lucide-react';
import { getAdminConfig, updateWidget, updateAdminConfig, generateDemoDataset } from '../utils/api';

export default function Admin() {
  const qc = useQueryClient();
  const [settings, setSettings] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');

  const { data: config } = useQuery({
    queryKey: ['admin-config'],
    queryFn: () => getAdminConfig().then(r => r.data)
  });

  useEffect(() => {
    if (config?.systemSettings) setSettings({ ...config.systemSettings });
  }, [config]);

  const toggleWidget = useMutation({
    mutationFn: ({ id, visible }) => updateWidget(id, { visible }),
    onSuccess: () => qc.invalidateQueries(['admin-config'])
  });

  const saveSettings = useMutation({
    mutationFn: (data) => updateAdminConfig({ systemSettings: data }),
    onSuccess: () => {
      qc.invalidateQueries(['admin-config']);
      setSavedMsg('System settings saved successfully');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  });

  const seedDemo = useMutation({
    mutationFn: () => generateDemoDataset(),
    onSuccess: () => {
      qc.invalidateQueries(['analytics-summary']);
      qc.invalidateQueries(['recent-documents']);
      qc.invalidateQueries(['documents']);
      qc.invalidateQueries(['confidence-distribution']);
      setSavedMsg('Demo dataset generated successfully');
      setTimeout(() => setSavedMsg(''), 3000);
    }
  });

  return (
    <div className="max-w-3xl space-y-4">
      {/* Widget Config */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <h3 className="text-sm font-semibold text-text-primary mb-1 flex items-center gap-2">
          <Settings size={14} className="text-accent-purple" /> Dashboard Widget Visibility
        </h3>
        <p className="text-text-muted text-xs mb-5">Toggle which widgets appear on the dashboard</p>

        <div className="space-y-2">
          {(config?.dashboardWidgets || []).map((widget, i) => (
            <motion.div
              key={widget.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg border border-bg-border"
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-2 h-2 rounded-full ${widget.visible ? 'bg-accent-green' : 'bg-text-muted'}`} />
                <span className="text-text-secondary text-sm">{widget.label}</span>
              </div>
              <button
                onClick={() => toggleWidget.mutate({ id: widget.id, visible: !widget.visible })}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  widget.visible
                    ? 'bg-accent-green/10 border-accent-green/30 text-accent-green'
                    : 'bg-bg-card border-bg-border text-text-muted hover:border-text-muted'
                }`}
              >
                {widget.visible ? <><Eye size={12} /> Visible</> : <><EyeOff size={12} /> Hidden</>}
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* System Settings */}
      {settings && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-6">
          <h3 className="text-sm font-semibold text-text-primary mb-1">System Settings</h3>
          <p className="text-text-muted text-xs mb-5">Configure platform behavior</p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                OCR Engine
              </label>
              <select className="input text-sm" value={settings.ocrEnabled ? 'enabled' : 'disabled'} onChange={(e) => setSettings(s => ({ ...s, ocrEnabled: e.target.value === 'enabled' }))}>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                AI Engine
              </label>
              <select className="input text-sm" value={settings.aiEnabled ? 'enabled' : 'disabled'} onChange={(e) => setSettings(s => ({ ...s, aiEnabled: e.target.value === 'enabled' }))}>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                Retention Period (Days)
              </label>
              <input type="number" min="1" max="3650" className="input text-sm" value={settings.retentionDays} onChange={(e) => setSettings(s => ({ ...s, retentionDays: parseInt(e.target.value || '0', 10) }))} />
            </div>
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                Confidence Threshold (%)
              </label>
              <input type="number" min="0" max="100" className="input text-sm" value={settings.confidenceThreshold} onChange={(e) => setSettings(s => ({ ...s, confidenceThreshold: parseInt(e.target.value || '0', 10) }))} />
            </div>
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                Max Upload Size (MB)
              </label>
              <input type="number" min="1" max="200" className="input text-sm" value={settings.maxUploadSizeMB} onChange={(e) => setSettings(s => ({ ...s, maxUploadSizeMB: parseInt(e.target.value || '1', 10) }))} />
            </div>
            <div>
              <label className="text-text-muted text-xs uppercase tracking-wide block mb-1.5">
                Theme
              </label>
              <select className="input text-sm" value={settings.theme} onChange={(e) => setSettings(s => ({ ...s, theme: e.target.value }))}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-5">
            <button
              onClick={() => saveSettings.mutate(settings)}
              className="btn-primary"
              disabled={saveSettings.isPending}
            >
              <Save size={14} />
              {saveSettings.isPending ? 'Saving...' : 'Save Settings'}
            </button>

            <button
              onClick={() => seedDemo.mutate()}
              className="btn-ghost border border-bg-border"
              disabled={seedDemo.isPending}
            >
              <Database size={14} />
              {seedDemo.isPending ? 'Generating...' : 'Generate Demo Dataset'}
            </button>
          </div>

          {savedMsg && (
            <div className="mt-3 text-sm text-accent-green bg-accent-green/10 border border-accent-green/30 rounded-lg px-3 py-2">
              {savedMsg}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}