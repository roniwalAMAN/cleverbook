import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import connectDB from './src/config/db.js';
import apiRoutes from './src/routes/api.js';
import { runReconciliation } from './src/services/reconciliationService.js';
import { startWorker } from './src/services/queueWorker.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Start queue worker for notifications
  startWorker();
  
  // Schedule Reconciliation Job - Default 2:00 AM IST
  cron.schedule('0 2 * * *', () => {
    console.log('Running scheduled reconciliation job at 2:00 AM IST');
    runReconciliation();
  }, {
    timezone: 'Asia/Kolkata' // IST timezone handling
  });
});
