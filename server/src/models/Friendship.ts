import mongoose, { Document, Schema, Types } from 'mongoose';
import { FRIENDSHIP_STATUSES } from '../constants/enums';

export interface IFriendship extends Document {
  pairKey: string;
  requesterId: Types.ObjectId;
  recipientId: Types.ObjectId;
  status: (typeof FRIENDSHIP_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
}

export const buildFriendshipPairKey = (userA: string, userB: string): string =>
  [String(userA), String(userB)].sort().join('_');

const FriendshipSchema = new Schema<IFriendship>(
  {
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: FRIENDSHIP_STATUSES,
      default: 'PENDING',
    },
  },
  { timestamps: true }
);

FriendshipSchema.index({ requesterId: 1, status: 1 });
FriendshipSchema.index({ recipientId: 1, status: 1 });

export const Friendship = mongoose.model<IFriendship>('Friendship', FriendshipSchema);
export default Friendship;
