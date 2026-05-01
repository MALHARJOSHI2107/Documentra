const express = require('express');
const router = express.Router();
const path = require('path');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const upload = require('../middleware/upload');
const { extractText } = require('../services/ocrService');
const { processDocument } = require('../services/aiEngine');

// Helper: create audit log
const log = async (action, docId, docName, details, level = 'info') => {
  try {
    await AuditLog.create({ action, documentId: docId, documentName: docName, details, level });
  } catch (e) { /* non-critical */ }
};

// POST /api/documents/upload
router.post('/upload', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { originalname, filename, size, path: filePath } = req.file;
  const uploadedBy = req.body.uploadedBy || 'Anonymous';
  const fileType = 'image';

  try {
    // Create initial document record
    const doc = await Document.create({
      filename,
      originalName: originalname,
      fileType,
      fileSize: size,
      filePath,
      ocrStatus: 'processing',
      uploadedBy
    });

    await log('DOCUMENT_UPLOADED', doc._id, originalname, `File uploaded by ${uploadedBy}`, 'info');

    // Run OCR
    let rawText = '';
    let ocrConfidence = 0;
    try {
      const ocrResult = await extractText(filePath);
      rawText = ocrResult.text;
      ocrConfidence = ocrResult.ocrConfidence;
    } catch (ocrErr) {
      console.error('OCR failed:', ocrErr.message);
      await log('OCR_FAILED', doc._id, originalname, ocrErr.message, 'error');
    }

    // Run AI Engine
    const aiResult = processDocument(rawText);

    // Update document with results
    const updatedDoc = await Document.findByIdAndUpdate(
      doc._id,
      {
        rawText,
        ocrStatus: 'completed',
        ...aiResult,
      },
      { new: true }
    );

    await log('AI_PROCESSING_COMPLETE', doc._id, originalname,
      `Type: ${aiResult.documentType}, Confidence: ${aiResult.confidence}%`, 'success');

    res.json({
      success: true,
      document: updatedDoc,
      message: 'Document processed successfully'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Processing failed: ' + err.message });
  }
});

// GET /api/documents — list all documents
router.get('/', async (req, res) => {
  try {
    const { type, status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (type && type !== 'all') query.documentType = type;
    if (status && status !== 'all') query.status = status;
    if (search) {
      query.$or = [
        { originalName: { $regex: search, $options: 'i' } },
        { 'metadata.studentName': { $regex: search, $options: 'i' } },
        { 'metadata.vendor': { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [docs, total] = await Promise.all([
      Document.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).lean(),
      Document.countDocuments(query)
    ]);

    res.json({ documents: docs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/documents/recent
router.get('/recent', async (req, res) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 }).limit(8).lean();
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/documents/:id
router.get('/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/documents/:id — update status or priority
router.patch('/:id', async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.body;
    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { ...(status && { status }), ...(priority && { priority }), ...(assignedTo && { assignedTo }) },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: 'Not found' });
    await log('DOCUMENT_UPDATED', doc._id, doc.originalName, `Status changed to ${status || 'unchanged'}`, 'info');
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/documents/:id
router.delete('/:id', async (req, res) => {
  try {
    const doc = await Document.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    await log('DOCUMENT_DELETED', doc._id, doc.originalName, 'Document removed from system', 'warning');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;