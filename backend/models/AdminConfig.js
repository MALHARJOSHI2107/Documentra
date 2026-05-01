const mongoose = require('mongoose');

const DashboardWidgetSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { _id: false });

const AdminConfigSchema = new mongoose.Schema({
  dashboardWidgets: {
    type: [DashboardWidgetSchema],
    default: []
  },
  systemSettings: {
    ocrEnabled: { type: Boolean, default: true },
    aiEnabled: { type: Boolean, default: true },
    retentionDays: { type: Number, default: 90, min: 1 },
    confidenceThreshold: { type: Number, default: 85, min: 0, max: 100 },
    maxUploadSizeMB: { type: Number, default: 10, min: 1 },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' }
  }
}, { timestamps: true });

module.exports = mongoose.model('AdminConfig', AdminConfigSchema);
