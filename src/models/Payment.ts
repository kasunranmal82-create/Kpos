import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import type { ShopPlan } from './Shop';

export interface IPayment extends Document {
  shopId: Types.ObjectId;
  shopName: string;
  plan: ShopPlan;
  amount: number;
  bankRef: string;
  slipNote?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: Date;
  periodStart?: Date;
  periodEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    shopName: { type: String, required: true },
    plan: {
      type: String,
      enum: ['TRIAL', 'MONTHLY', 'YEARLY', 'LIFETIME'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    bankRef: { type: String, required: true, trim: true },
    slipNote: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
    periodStart: { type: Date },
    periodEnd: { type: Date },
  },
  { timestamps: true }
);

PaymentSchema.index({ status: 1, createdAt: -1 });

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
