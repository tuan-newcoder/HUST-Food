import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReaction extends Document {
  postId: Types.ObjectId;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ReactionSchema = new Schema<IReaction>(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

ReactionSchema.index({ postId: 1, userId: 1 }, { unique: true });

export const Reaction = mongoose.model<IReaction>('Reaction', ReactionSchema);
export default Reaction;
