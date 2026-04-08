import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  awbNumber: { type: String, required: true, unique: true, index: true },
  merchantId: { type: String, required: true },
  courierPartner: { type: String, required: true },
  orderStatus: { type: String, required: true, enum: ['DELIVERED', 'RTO', 'IN_TRANSIT', 'LOST'] },
  codAmount: { type: Number, required: true },
  declaredWeight: { type: Number, required: true },
  orderDate: { type: Date, required: true },
  deliveryDate: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
