import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IPurchase extends Document {
  shopId: Types.ObjectId;
  grnNo: string;
  supplierId?: Types.ObjectId | null;
  supplierName: string;
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  note?: string;
  createdBy: string;
  createdAt: Date;
}

const PurchaseSchema = new Schema<IPurchase>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    grnNo: { type: String, required: true },
    supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', default: null },
    supplierName: { type: String, default: 'General Supplier' },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0.001 },
    unitCost: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, required: true, min: 0 },
    note: { type: String, default: '' },
    createdBy: { type: String, default: 'Admin' },
  },
  { timestamps: true }
);

PurchaseSchema.index({ shopId: 1, createdAt: -1 });

export const Purchase: Model<IPurchase> =
  mongoose.models.Purchase || mongoose.model<IPurchase>('Purchase', PurchaseSchema);
