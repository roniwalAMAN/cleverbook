import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from '../models/Order.js';

dotenv.config();

const TENS = 50;

const seedOrders = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cleverbooks');
  await Order.deleteMany({});
  
  const orders = [];
  const startAwb = 100000;
  
  for (let i = 0; i < TENS; i++) {
    const isMockDelivered = i % 2 === 0;
    const isMockRto = i % 5 === 0;
    const status = isMockRto ? 'RTO' : (isMockDelivered ? 'DELIVERED' : 'IN_TRANSIT');
    const awb = `AWB${startAwb + i}`;
    
    orders.push({
      awbNumber: awb,
      merchantId: 'M-101',
      courierPartner: 'delhivery',
      orderStatus: status,
      codAmount: 1500 + (i * 10),
      declaredWeight: 1.0,
      orderDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      deliveryDate: status === 'DELIVERED' ? new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) : null
    });
  }

  await Order.insertMany(orders);
  console.log('Seeded 50 Orders successfully');
  
  console.log('\n--- MOCK DISCREPANCY BATCH DATA TO UPLOAD ---');
  console.log(`awbNumber,settledCodAmount,chargedWeight,forwardCharge,rtoCharge,codHandlingFee,settlementDate`);
  // Short COD
  console.log(`AWB10000,1200,1.0,100,0,50,2023-11-01`);
  // Weight Dispute
  console.log(`AWB10002,1520,2.5,200,0,50,2023-11-01`);
  // Phantom RTO (Order is DELIVERED, but RTO charged)
  console.log(`AWB10004,1540,1.0,100,150,50,2023-11-01`);
  // All Good
  console.log(`AWB10006,1560,1.0,100,0,50,2023-11-01`);
  
  process.exit(0);
};

seedOrders();
