import mongoose, { Schema, Document, Model } from 'mongoose';

export type ShopPlan = 'TRIAL' | 'MONTHLY' | 'YEARLY' | 'LIFETIME';
export type ShopStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED';

export interface IShop extends Document {
  name: string;
  ownerName: string;
  phone: string;
  email?: string;
  address?: string;
  industry: string;
  plan: ShopPlan;
  status: ShopStatus;
  subscriptionExpiry: Date | null;
  currency: string;
  taxPercent: number;
  receiptHeader: string;
  receiptFooter: string;
  lowStockDefault: number;
  createdAt: Date;
  updatedAt: Date;
}

const ShopSchema = new Schema<IShop>(
  {
    name: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    industry: { type: String, default: 'Retail' },
    plan: {
      type: String,
      enum: ['TRIAL', 'MONTHLY', 'YEARLY', 'LIFETIME'],
      default: 'TRIAL',
    },
    status: {
      type: String,
      enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'EXPIRED'],
      default: 'PENDING',
      index: true,
    },
    subscriptionExpiry: { type: Date, default: null, index: true },
    currency: { type: String, default: 'LKR' },
    taxPercent: { type: Number, default: 0, min: 0, max: 100 },
    receiptHeader: { type: String, default: 'Thank you for shopping with us!' },
    receiptFooter: { type: String, default: 'Powered by K POS • Goods once sold are non-refundable.' },
    lowStockDefault: { type: Number, default: 5 },
  },
  { timestamps: true }
);

export const Shop: Model<IShop> = mongoose.models.Shop || mongoose.model<IShop>('Shop', ShopSchema);
