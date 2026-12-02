import mongoose, { Document, Schema } from 'mongoose';
import { USER_ROLES, USER_STATUSES } from '../constants/enums';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  avatarUrl: string;
  bio: string;
  role: (typeof USER_ROLES)[number];
  status: (typeof USER_STATUSES)[number];
  refreshToken?: string | null;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Tên đăng nhập không được để trống'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Tên đăng nhập phải có ít nhất 3 ký tự'],
      maxlength: [30, 'Tên đăng nhập tối đa 30 ký tự'],
    },
    email: {
      type: String,
      required: [true, 'Email không được để trống'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không đúng định dạng'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Mật khẩu không được để trống'],
      select: false,
    },
    fullName: {
      type: String,
      required: [true, 'Họ và tên không được để trống'],
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: 'https://res.cloudinary.com/hustfood/image/upload/v1/default-avatar.png',
    },
    bio: {
      type: String,
      maxlength: [250, 'Tiểu sử tối đa 250 ký tự'],
      default: '',
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'USER',
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: 'ACTIVE',
      index: true,
    },
    refreshToken: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordToken: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
      default: null,
    },
    followersCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    followingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    postsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

UserSchema.index({ status: 1, role: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
export default User;
