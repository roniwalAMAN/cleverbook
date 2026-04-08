import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  settlementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Settlement' },
  merchantId: { type: String, required: true },
  awbNumber: { type: String, required: true },
  discrepancies: [{ type: String }],
  payload: { type: Object },
  status: { type: String, enum: ['PENDING', 'SENT', 'FAILED'], default: 'PENDING' },
  attempts: { type: Number, default: 0 },
  lastAttemptAt: { type: Date },
  error: { type: String }
}, { timestamps: true });

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
