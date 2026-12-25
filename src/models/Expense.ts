import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IExpense extends Document {
  shopId: Types.ObjectId;
  title: string;
  category: string;
  amount: number;
  date: Date;
  note?: string;
  createdBy: string;
  createdAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, index: true },
    note: { type: String, default: '' },
    createdBy: { type: String, default: 'Admin' },
  },
  { timestamps: true }
);

ExpenseSchema.index({ shopId: 1, date: -1 });

export const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);
