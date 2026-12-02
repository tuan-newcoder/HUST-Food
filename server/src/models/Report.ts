import mongoose, { Document, Schema, Types } from 'mongoose';
import {
  REPORT_TARGET_TYPES,
  REPORT_REASONS,
  REPORT_STATUSES,
} from '../constants/enums';

export interface IReport extends Document {
  reporterId: Types.ObjectId;
  targetType: (typeof REPORT_TARGET_TYPES)[number];
  targetPostId?: Types.ObjectId | null;
  targetReviewId?: Types.ObjectId | null;
  reason: (typeof REPORT_REASONS)[number];
  description?: string;
  status: (typeof REPORT_STATUSES)[number];
  resolvedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    reporterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: REPORT_TARGET_TYPES,
      required: true,
    },
    targetPostId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
    targetReviewId: {
      type: Schema.Types.ObjectId,
      ref: 'Review',
      default: null,
    },
    reason: {
      type: String,
      enum: REPORT_REASONS,
      required: true,
    },
    description: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'PENDING',
    },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

ReportSchema.index({ status: 1, createdAt: -1 });
ReportSchema.index({
  reporterId: 1,
  targetType: 1,
  targetPostId: 1,
  targetReviewId: 1,
});

export const Report = mongoose.model<IReport>('Report', ReportSchema);
export default Report;
