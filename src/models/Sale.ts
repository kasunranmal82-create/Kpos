import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISaleItem {
  productId: Types.ObjectId;
  name: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discount: number;
  total: number;
}

export interface ISale extends Document {
  shopId: Types.ObjectId;
  invoiceNo: string;
  clientOfflineId?: string;
  cashierId: Types.ObjectId;
  cashierName: string;
  customerId?: Types.ObjectId | null;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  items: ISaleItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  totalCost: number;
  grossProfit: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: 'CASH' | 'CARD' | 'CREDIT' | 'COD' | 'BANK';
  status: 'COMPLETED' | 'REFUNDED' | 'PENDING_COD' | 'DELIVERED';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SaleItemSchema = new Schema<ISaleItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    sku: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 0.001 },
    unitPrice: { type: Number, required: true, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const SaleSchema = new Schema<ISale>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    invoiceNo: { type: String, required: true },
    clientOfflineId: { type: String, sparse: true, index: true },
    cashierId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cashierName: { type: String, default: 'Cashier' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
    customerName: { type: String, default: 'Walk-in Customer' },
    customerPhone: { type: String, default: '' },
    deliveryAddress: { type: String, default: '' },
    items: { type: [SaleItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    taxTotal: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, default: 0, min: 0 },
    grossProfit: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    changeAmount: { type: Number, default: 0, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'CARD', 'CREDIT', 'COD', 'BANK'],
      default: 'CASH',
    },
    status: {
      type: String,
      enum: ['COMPLETED', 'REFUNDED', 'PENDING_COD', 'DELIVERED'],
      default: 'COMPLETED',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

SaleSchema.index({ shopId: 1, createdAt: -1 });
SaleSchema.index({ shopId: 1, invoiceNo: 1 }, { unique: true });

export const Sale: Model<ISale> = mongoose.models.Sale || mongoose.model<ISale>('Sale', SaleSchema);
