import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ICreditLedger extends Document {
  shopId: Types.ObjectId;
  customerId: Types.ObjectId;
  type: 'CHARGE' | 'REPAYMENT';
  amount: number;
  balanceAfter: number;
  reference?: string;
  note?: string;
  createdBy: string;
  createdAt: Date;
}

const CreditLedgerSchema = new Schema<ICreditLedger>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    type: { type: String, enum: ['CHARGE', 'REPAYMENT'], required: true },
    amount: { type: Number, required: true, min: 0 },
    balanceAfter: { type: Number, required: true },
    reference: { type: String, default: '' },
    note: { type: String, default: '' },
    createdBy: { type: String, default: 'Staff' },
  },
  { timestamps: true }
);

CreditLedgerSchema.index({ shopId: 1, customerId: 1, createdAt: -1 });

export const CreditLedger: Model<ICreditLedger> =
  mongoose.models.CreditLedger || mongoose.model<ICreditLedger>('CreditLedger', CreditLedgerSchema);
