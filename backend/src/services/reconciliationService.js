import Order from '../models/Order.js';
import Settlement from '../models/Settlement.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import { notificationQueue } from './queueWorker.js';

export const runReconciliation = async () => {
  const job = await Job.create({ status: 'RUNNING' });
  let processed = 0;
  let discrepanciesFound = 0;

  try {
    const pendingSettlements = await Settlement.find({ status: 'PENDING_REVIEW' });

    for (const stl of pendingSettlements) {
      processed++;
      const order = await Order.findOne({ awbNumber: stl.awbNumber });
      
      if (!order) {
        // Assume mismatched or unknown AWB, track as discrepancy?
        // Let's purely look at matched AWBs for now
        continue;
      }

      let discrepancyTypes = [];

      // Rule 1: COD Short-remittance
      const expectedRemittance = order.codAmount;
      const lowerBound = expectedRemittance - Math.min(order.codAmount * 0.02, 10);
      if (stl.settledCodAmount < lowerBound) {
        discrepancyTypes.push('COD_SHORT_REMITTANCE');
      }

      // Rule 2: Weight Dispute
      if (stl.chargedWeight > order.declaredWeight * 1.10) {
        discrepancyTypes.push('WEIGHT_DISPUTE');
      }

      // Rule 3: Phantom RTO
      if (stl.rtoCharge > 0 && order.orderStatus === 'DELIVERED') {
        discrepancyTypes.push('PHANTOM_RTO_CHARGE');
      }

      // Rule 5: Duplicate Settlement (Checked in another layer or historically)
      const historicalSettlements = await Settlement.find({ awbNumber: stl.awbNumber, _id: { $ne: stl._id } });
      if (historicalSettlements.length > 0) {
        discrepancyTypes.push('DUPLICATE_SETTLEMENT');
      }

      if (discrepancyTypes.length > 0) {
        discrepanciesFound++;
        stl.status = 'DISCREPANCY';
        stl.discrepancies = discrepancyTypes;
        
        // Queue Notification
        const notification = await Notification.create({
          settlementId: stl._id,
          merchantId: order.merchantId,
          awbNumber: stl.awbNumber,
          discrepancies: discrepancyTypes,
          payload: {
            merchantId: order.merchantId,
            awbNumber: stl.awbNumber,
            discrepancyType: discrepancyTypes.join(', '),
            expectedValue: order.codAmount,
            actualValue: stl.settledCodAmount,
            suggestedAction: 'Raise ticket with courier portal'
          }
        });
        
        await notificationQueue.add('send-notification', { notificationId: notification._id, payload: notification.payload }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 }});
      } else {
        stl.status = 'MATCHED';
      }
      stl.reconciledAt = new Date();
      await stl.save();
    }

    job.status = 'COMPLETED';
    job.recordsProcessed = processed;
    job.discrepanciesFound = discrepanciesFound;
    job.completedAt = new Date();
    await job.save();

  } catch (err) {
    job.status = 'FAILED';
    job.error = err.message;
    job.completedAt = new Date();
    await job.save();
  }
};
