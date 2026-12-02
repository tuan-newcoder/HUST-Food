import mongoose, { Document, Schema, Types } from 'mongoose';
import { REVIEW_STATUSES } from '../constants/enums';

export interface IReview extends Document {
  placeId: Types.ObjectId;
  authorId: Types.ObjectId;
  ratings: {
    taste: number;
    price: number;
    hygiene: number;
    service: number;
    overall?: number;
  };
  content: string;
  images: string[];
  status: (typeof REVIEW_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    placeId: { type: Schema.Types.ObjectId, ref: 'Place', required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    ratings: {
      taste: { type: Number, required: true, min: 1, max: 5 },
      price: { type: Number, required: true, min: 1, max: 5 },
      hygiene: { type: Number, required: true, min: 1, max: 5 },
      service: { type: Number, required: true, min: 1, max: 5 },
      overall: { type: Number, min: 1, max: 5 },
    },
    content: { type: String, required: true, maxlength: 2000 },
    images: [{ type: String }],
    status: { type: String, enum: REVIEW_STATUSES, default: 'PUBLISHED' },
  },
  { timestamps: true }
);

ReviewSchema.index({ placeId: 1, createdAt: -1 });
ReviewSchema.index({ placeId: 1, authorId: 1 }, { unique: true });

ReviewSchema.pre('save', function (next) {
  const { taste, price, hygiene, service } = this.ratings;
  this.ratings.overall = Number(((taste + price + hygiene + service) / 4).toFixed(1));
  next();
});

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
export default Review;
