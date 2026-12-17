import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMessage extends Document {
  conversationKey: string;
  senderId: Types.ObjectId;
  recipientId: Types.ObjectId;
  content: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const buildConversationKey = (userA: string, userB: string): string =>
  [String(userA), String(userB)].sort().join('_');

const MessageSchema = new Schema<IMessage>(
  {
    conversationKey: {
      type: String,
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Tin nhắn tối đa 2000 ký tự'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

MessageSchema.index({ conversationKey: 1, _id: -1 });
MessageSchema.index({ recipientId: 1, isRead: 1 });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
export default Message;
