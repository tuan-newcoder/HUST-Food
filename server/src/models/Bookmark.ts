import mongoose, { Document, Schema, Types } from 'mongoose';
import { BOOKMARK_TARGET_TYPES } from '../constants/enums';

export interface IBookmark extends Document {
  userId: Types.ObjectId;
  targetType: (typeof BOOKMARK_TARGET_TYPES)[number];
  placeId?: Types.ObjectId | null;
  postId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: BOOKMARK_TARGET_TYPES,
      required: true,
    },
    placeId: {
      type: Schema.Types.ObjectId,
      ref: 'Place',
      default: null,
    },
    postId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
  },
  { timestamps: true }
);

BookmarkSchema.index({ userId: 1, targetType: 1, placeId: 1, postId: 1 });

export const Bookmark = mongoose.model<IBookmark>('Bookmark', BookmarkSchema);
export default Bookmark;
