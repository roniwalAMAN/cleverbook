import { Queue, Worker } from 'bullmq';
import axios from 'axios';
import Notification from '../models/Notification.js';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
};

export const notificationQueue = new Queue('discrepancy-notifications', { connection });

export const startWorker = () => {
  const worker = new Worker('discrepancy-notifications', async job => {
    const { notificationId, payload } = job.data;
    
    try {
      const webhookUrl = process.env.WEBHOOK_URL || 'https://webhook.site/#!/'; // Usually overridden
      
      if(webhookUrl !== 'https://webhook.site/#!/') {
         await axios.post(webhookUrl, payload, {
           headers: { 'X-Idempotency-Key': notificationId }
         });
      } else {
         console.log(`[DRY RUN] Would send to webhook: `, payload);
      }
      
      await Notification.findByIdAndUpdate(notificationId, {
        status: 'SENT',
        lastAttemptAt: new Date(),
        $inc: { attempts: 1 }
      });
      
    } catch (error) {
      await Notification.findByIdAndUpdate(notificationId, {
        error: error.message,
        lastAttemptAt: new Date(),
        $inc: { attempts: 1 }
      });
      throw error; // Let BullMQ retry
    }
  }, { 
    connection,
    settings: {
      backoffStrategies: {
        exponential: function (attemptsMade, err) {
          return Math.pow(2, attemptsMade) * 1000;
        }
      }
    }
  });

  worker.on('failed', async (job, err) => {
    console.log(`Job ${job.id} failed: ${err.message}`);
    if(job.attemptsMade >= job.opts.attempts) {
      await Notification.findByIdAndUpdate(job.data.notificationId, { status: 'FAILED' });
    }
  });

  worker.on('completed', job => {
    console.log(`Job ${job.id} has completed successfully`);
  });
};
