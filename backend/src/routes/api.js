import express from 'express';
import multer from 'multer';
import csvParser from 'csv-parser';
import stream from 'stream';
import Settlement from '../models/Settlement.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import { runReconciliation } from '../services/reconciliationService.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const uploadLimiter = rateLimit({ windowMs: 60 * 1000, max: 5, message: 'Too many uploads from this IP, please try again after a minute' });

router.post('/settlements/upload', uploadLimiter, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const batchId = `BATCH-${Date.now()}`;
  const results = [];
  
  const bufferStream = new stream.PassThrough();
  bufferStream.end(req.file.buffer);

  let isCSV = req.file.originalname.endsWith('.csv') || req.file.mimetype === 'text/csv';

  if(isCSV) {
    bufferStream
      .pipe(csvParser())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        try {
          const docs = results.map(row => ({
            awbNumber: row.awbNumber,
            settledCodAmount: Number(row.settledCodAmount),
            chargedWeight: Number(row.chargedWeight),
            forwardCharge: Number(row.forwardCharge),
            rtoCharge: Number(row.rtoCharge),
            codHandlingFee: Number(row.codHandlingFee),
            settlementDate: new Date(row.settlementDate),
            batchId
          }));
          await Settlement.insertMany(docs, { ordered: false });
          res.json({ message: 'Batch uploaded successfully', batchId, count: docs.length });
        } catch (err) {
          // ordered: false throws error if some inserts fail (e.g., duplicates) but continues. We ignore unique constraint errors.
          if(err.code === 11000) return res.json({ message: 'Batch uploaded with some duplicates skipped', batchId });
          res.status(500).json({ error: err.message });
        }
      });
  } else {
    try {
      const data = JSON.parse(req.file.buffer.toString());
      const docs = data.map(row => ({...row, batchId}));
      await Settlement.insertMany(docs, { ordered: false });
      res.json({ message: 'JSON Batch uploaded successfully', batchId, count: docs.length });
    } catch(err) {
      if(err.code === 11000) return res.json({ message: 'Batch uploaded with some duplicates skipped', batchId });
      res.status(500).json({ error: err.message });
    }
  }
});

router.get('/settlements', async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const data = await Settlement.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json(data);
});

router.get('/jobs', async (req, res) => {
  const data = await Job.find().sort({ createdAt: -1 }).limit(10);
  res.json(data);
});

router.get('/notifications', async (req, res) => {
  const data = await Notification.find().sort({ createdAt: -1 }).limit(50);
  res.json(data);
});

router.post('/jobs/trigger', async (req, res) => {
  runReconciliation(); // async fire and forget
  res.json({ message: 'Reconciliation job triggered' });
});

router.get('/stats', async (req, res) => {
  const discrepancies = await Settlement.aggregate([
    { $match: { status: 'DISCREPANCY' }},
    { $group: { _id: null, total: { $sum: '$settledCodAmount' }}}
  ]);
  const counts = await Settlement.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 }}}
  ]);
  const statuses = counts.reduce((acc, curr) => ({...acc, [curr._id]: curr.count}), {});
  
  res.json({
    totalDiscrepancyValue: discrepancies[0]?.total || 0,
    statuses
  });
});

export default router;
