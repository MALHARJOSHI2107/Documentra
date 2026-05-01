const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  fileType: { type: String, enum: ['image'], required: true },
  fileSize: { type: Number },
  filePath: { type: String },

  // OCR
  rawText: { type: String, default: '' },
  ocrStatus: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },

  // AI Engine
  documentType: {
    type: String,
    enum: ['marksheet', 'certificate', 'invoice', 'receipt', 'id_card', 'contract', 'application_form', 'unknown'],
    default: 'unknown'
  },
  confidence: { type: Number, default: 0, min: 0, max: 100 },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  tags: [{ type: String }],
  extractionNotes: { type: String, default: '' },

  // Admin config
  status: { type: String, enum: ['pending', 'reviewed', 'approved', 'rejected'], default: 'pending' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  assignedTo: { type: String, default: 'Unassigned' },

  uploadedBy: { type: String, default: 'System' },
}, {
  timestamps: true
});

DocumentSchema.index({ documentType: 1, status: 1, createdAt: -1 });
DocumentSchema.index({ tags: 1 });

module.exports = mongoose.model('Document', DocumentSchema);