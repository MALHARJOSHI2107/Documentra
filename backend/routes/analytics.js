const express = require('express');
const router = express.Router();
const Document = require('../models/Document');

// GET /api/analytics/summary
router.get('/summary', async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);

    const [total, pending, approved, rejected, avgConfArr, typeBreakdown, statusDistribution, trendAgg] = await Promise.all([
      Document.countDocuments(),
      Document.countDocuments({ status: 'pending' }),
      Document.countDocuments({ status: 'approved' }),
      Document.countDocuments({ status: 'rejected' }),
      Document.aggregate([{ $group: { _id: null, avg: { $avg: '$confidence' } } }]),
      Document.aggregate([
        { $group: { _id: '$documentType', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Document.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Document.aggregate([
        {
          $match: { createdAt: { $gte: start } }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
            avgConf: { $avg: '$confidence' }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    const trendByDate = new Map(trendAgg.map(item => [item._id, item]));
    const recentTrend = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const fromAgg = trendByDate.get(key);
      recentTrend.push({
        date: key,
        uploads: fromAgg?.count || 0,
        confidence: Math.round(fromAgg?.avgConf || 0)
      });
    }

    res.json({
      total,
      pending,
      approved,
      rejected,
      reviewed: total - pending,
      avgConfidence: avgConfArr[0]?.avg ? Math.round(avgConfArr[0].avg) : 0,
      typeBreakdown: typeBreakdown.map(t => ({
        name: (t._id || 'unknown').replace('_', ' '),
        value: t.count
      })),
      statusDistribution: statusDistribution.map((item) => ({
        name: item._id || 'unknown',
        value: item.count
      })),
      recentTrend
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/confidence-distribution
router.get('/confidence-distribution', async (req, res) => {
  try {
    const data = await Document.aggregate([
      {
        $bucket: {
          groupBy: '$confidence',
          boundaries: [0, 20, 40, 60, 80, 101],
          default: 'Other',
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    const labels = ['0-20', '21-40', '41-60', '61-80', '81-100'];
    const formatted = labels.map((label, i) => ({
      range: label,
      count: data[i]?.count || 0
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;