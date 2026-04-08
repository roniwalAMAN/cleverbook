import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  jobType: { type: String, default: 'RECONCILIATION' },
  status: { type: String, enum: ['RUNNING', 'COMPLETED', 'FAILED'], default: 'RUNNING' },
  recordsProcessed: { type: Number, default: 0 },
  discrepanciesFound: { type: Number, default: 0 },
  error: { type: String },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
}, { timestamps: true });

export default mongoose.models.Job || mongoose.model('Job', jobSchema);
