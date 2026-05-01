const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
  documentName: { type: String },
  user: { type: String, default: 'System' },
  details: { type: String },
  ipAddress: { type: String, default: 'localhost' },
  level: { type: String, enum: ['info', 'warning', 'error', 'success'], default: 'info' },
}, {
  timestamps: true
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);