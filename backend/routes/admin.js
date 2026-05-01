const express = require('express');
const router = express.Router();
const AdminConfig = require('../models/AdminConfig');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');

const DEFAULT_CONFIG = {
  dashboardWidgets: [
    { id: 'total_docs', label: 'Total Documents', visible: true, order: 1 },
    { id: 'pending_review', label: 'Pending Review', visible: true, order: 2 },
    { id: 'avg_confidence', label: 'Avg Confidence', visible: true, order: 3 },
    { id: 'approved_today', label: 'Approved Today', visible: true, order: 4 },
    { id: 'type_breakdown', label: 'Type Breakdown Chart', visible: true, order: 5 },
    { id: 'upload_trend', label: 'Upload Trend Chart', visible: true, order: 6 },
    { id: 'confidence_trend', label: 'Confidence Trend Chart', visible: true, order: 7 },
    { id: 'recent_uploads', label: 'Recent Uploads Table', visible: true, order: 7 },
    { id: 'status_distribution', label: 'Status Distribution Chart', visible: true, order: 8 },
    { id: 'audit_trail', label: 'Audit Trail Widget', visible: false, order: 9 }
  ],
  systemSettings: {
    ocrEnabled: true,
    aiEnabled: true,
    retentionDays: 90,
    confidenceThreshold: 85,
    maxUploadSizeMB: 10,
    theme: 'dark'
  }
};

const getConfig = async () => {
  let config = await AdminConfig.findOne();
  if (!config) {
    config = await AdminConfig.create(DEFAULT_CONFIG);
  }
  return config;
};

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// GET /api/admin/config
router.get('/config', async (req, res) => {
  try {
    const config = await getConfig();
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/config
router.put('/config', async (req, res) => {
  try {
    const current = await getConfig();
    const nextDashboardWidgets = req.body.dashboardWidgets || current.dashboardWidgets;
    const nextSystemSettings = {
      ...current.systemSettings.toObject(),
      ...(req.body.systemSettings || {})
    };

    current.dashboardWidgets = nextDashboardWidgets;
    current.systemSettings = nextSystemSettings;
    await current.save();

    res.json({ success: true, config: current, message: 'Admin configuration saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/widgets/:id
router.patch('/widgets/:id', async (req, res) => {
  try {
    const config = await getConfig();
    const { id } = req.params;
    const { visible, order } = req.body;

    config.dashboardWidgets = config.dashboardWidgets.map((widget) =>
      widget.id === id
        ? {
            ...widget.toObject(),
            ...(visible !== undefined ? { visible } : {}),
            ...(order !== undefined ? { order } : {})
          }
        : widget.toObject()
    );

    await config.save();
    res.json({ success: true, config, message: 'Widget updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/demo-dataset
router.post('/demo-dataset', async (req, res) => {
  try {
    const docTemplates = [
      { type: 'marksheet', title: 'Semester Result Marksheet' },
      { type: 'certificate', title: 'Course Completion Certificate' },
      { type: 'id_card', title: 'Student Identity Card' },
      { type: 'application_form', title: 'Scholarship Application Form' },
      { type: 'invoice', title: 'Vendor Invoice' },
      { type: 'receipt', title: 'Payment Receipt' },
      { type: 'contract', title: 'Service Contract Agreement' }
    ];
    const statuses = ['pending', 'reviewed', 'approved', 'rejected'];
    const tagsByType = {
      marksheet: ['educational', 'verified', 'scanned'],
      certificate: ['educational', 'verified'],
      id_card: ['personal', 'government'],
      application_form: ['educational', 'urgent'],
      invoice: ['financial', 'digital'],
      receipt: ['financial'],
      contract: ['legal', 'verified']
    };

    const now = Date.now();
    const documents = [];
    const logs = [];
    const totalRecords = 84;

    for (let i = 0; i < totalRecords; i++) {
      const template = randomFrom(docTemplates);
      const confidence = Math.floor(52 + Math.random() * 46);
      const status = randomFrom(statuses);
      const createdAt = new Date(now - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000));
      const filename = `${template.type}-${Date.now()}-${i}.jpg`;
      const metadata = {
        referenceId: `${template.type.toUpperCase().slice(0, 3)}-${String(1000 + i)}`,
        owner: randomFrom(['Aarav Singh', 'Isha Sharma', 'Vikram Patel', 'Riya Mehta', 'Karan Nair']),
        department: randomFrom(['Academics', 'Finance', 'Administration', 'HR']),
        location: randomFrom(['Mumbai', 'Delhi', 'Bangalore', 'Pune'])
      };

      documents.push({
        filename,
        originalName: `${template.title} ${i + 1}.jpg`,
        fileType: 'image',
        fileSize: 240000 + Math.floor(Math.random() * 2800000),
        filePath: `uploads/${filename}`,
        rawText: `${template.title} generated demo OCR content for analytics visualisation record ${i + 1}.`,
        ocrStatus: 'completed',
        documentType: template.type,
        confidence,
        metadata,
        tags: tagsByType[template.type] || ['scanned'],
        extractionNotes: confidence < 65 ? 'Low confidence sample for review queue realism' : '',
        status,
        priority: randomFrom(['low', 'medium', 'high']),
        assignedTo: randomFrom(['Admin', 'Reviewer 1', 'Reviewer 2']),
        uploadedBy: 'Demo Seed',
        createdAt,
        updatedAt: createdAt
      });
    }

    const insertedDocs = await Document.insertMany(documents, { ordered: false });
    insertedDocs.forEach((doc) => {
      logs.push({
        action: 'DEMO_DOCUMENT_SEEDED',
        documentId: doc._id,
        documentName: doc.originalName,
        user: 'DemoGenerator',
        details: `Generated ${doc.documentType} (${doc.status}) with ${doc.confidence}% confidence`,
        level: 'info',
        createdAt: doc.createdAt,
        updatedAt: doc.createdAt
      });
      logs.push({
        action: 'AI_PROCESSING_COMPLETE',
        documentId: doc._id,
        documentName: doc.originalName,
        user: 'DemoGenerator',
        details: `AI processing complete for demo record`,
        level: 'success',
        createdAt: new Date(doc.createdAt.getTime() + 2 * 60 * 1000),
        updatedAt: new Date(doc.createdAt.getTime() + 2 * 60 * 1000)
      });
    });

    await AuditLog.insertMany(logs, { ordered: false });

    res.json({
      success: true,
      insertedDocuments: insertedDocs.length,
      insertedAuditLogs: logs.length,
      message: 'Demo dataset generated successfully'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;