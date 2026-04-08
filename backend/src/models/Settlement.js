import mongoose from 'mongoose';

const settlementSchema = new mongoose.Schema({
  awbNumber: { type: String, required: true, index: true },
  settledCodAmount: { type: Number, required: true },
  chargedWeight: { type: Number, required: true },
  forwardCharge: { type: Number, required: true },
  rtoCharge: { type: Number, required: true },
  codHandlingFee: { type: Number, required: true },
  settlementDate: { type: Date, required: true },
  batchId: { type: String, required: true, index: true },
  status: { type: String, enum: ['MATCHED', 'DISCREPANCY', 'PENDING_REVIEW'], default: 'PENDING_REVIEW' },
  discrepancies: [{ type: String }],
  reconciledAt: { type: Date }
}, { timestamps: true });

// Ensure we don't have exact duplicate settlement hashes in the same batch
settlementSchema.index({ batchId: 1, awbNumber: 1 }, { unique: true });

export default mongoose.models.Settlement || mongoose.model('Settlement', settlementSchema);
