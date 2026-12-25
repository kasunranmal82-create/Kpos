import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IProduct extends Document {
  shopId: Types.ObjectId;
  name: string;
  nameSi?: string;
  sku?: string;
  barcode?: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStockAlert: number;
  unit: string;
  expiryDate?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    name: { type: String, required: true, trim: true },
    nameSi: { type: String, trim: true, default: '' },
    sku: { type: String, trim: true, default: '' },
    barcode: { type: String, trim: true, default: '' },
    category: { type: String, default: 'General', trim: true },
    costPrice: { type: Number, default: 0, min: 0 },
    sellPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0 },
    minStockAlert: { type: Number, default: 5, min: 0 },
    unit: { type: String, default: 'pcs' },
    expiryDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Compound tenant indexes for fast lookups at 2000+ shops scale
ProductSchema.index({ shopId: 1, barcode: 1 });
ProductSchema.index({ shopId: 1, category: 1 });
ProductSchema.index({ shopId: 1, name: 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
