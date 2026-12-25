import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISystemConfig extends Document {
  key: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  whatsappSupport: string;
  monthlyPrice: number;
  yearlyPrice: number;
  lifetimePrice: number;
  trialDays: number;
  announcement: string;
  updatedAt: Date;
}

const SystemConfigSchema = new Schema<ISystemConfig>(
  {
    key: { type: String, unique: true, default: 'GLOBAL' },
    bankName: { type: String, default: 'Bank of Ceylon (BOC)' },
    accountName: { type: String, default: 'M K R DISSANAYAKE' },
    accountNumber: { type: String, default: '6238159' },
    branchName: { type: String, default: 'Passara (Branch Code: 503)' },
    whatsappSupport: { type: String, default: '+94 7X XXX XXXX' },
    monthlyPrice: { type: Number, default: 1500 },
    yearlyPrice: { type: Number, default: 15000 },
    lifetimePrice: { type: Number, default: 45000 },
    trialDays: { type: Number, default: 7 },
    announcement: {
      type: String,
      default: 'Welcome to K POS! Fast, bilingual cloud + offline-resilient POS for Sri Lanka.',
    },
  },
  { timestamps: true }
);

export const SystemConfig: Model<ISystemConfig> =
  mongoose.models.SystemConfig || mongoose.model<ISystemConfig>('SystemConfig', SystemConfigSchema);
