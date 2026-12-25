import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import type { UserRole } from '@/lib/auth';

export interface IUser extends Document {
  username: string;
  passwordHash: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  shopId?: Types.ObjectId | null;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'OWNER', 'MANAGER', 'CASHIER'],
      default: 'CASHIER',
      index: true,
    },
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', default: null, index: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
