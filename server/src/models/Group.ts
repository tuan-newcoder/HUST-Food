import mongoose, { Document, Schema, Types } from 'mongoose';

export type GroupCategory =
  | 'STREET_FOOD'
  | 'CAFE_STUDY'
  | 'BUDGET_MEAL'
  | 'COOKING'
  | 'LATE_NIGHT'
  | 'OTHER';

export interface IGroup extends Document {
  name: string;
  description: string;
  category: GroupCategory;
  area: string;
  coverImage: string;
  ownerId: Types.ObjectId;
  members: Types.ObjectId[];
  membersCount: number;
  postsCount: number;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GroupSchema = new Schema<IGroup>(
  {
    name: {
      type: String,
      required: [true, 'Tên nhóm không được để trống'],
      trim: true,
      maxlength: [80, 'Tên nhóm tối đa 80 ký tự'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Mô tả nhóm tối đa 300 ký tự'],
    },
    category: {
      type: String,
      enum: ['STREET_FOOD', 'CAFE_STUDY', 'BUDGET_MEAL', 'COOKING', 'LATE_NIGHT', 'OTHER'],
      default: 'STREET_FOOD',
    },
    area: {
      type: String,
      default: 'Quanh Bách Khoa',
      trim: true,
      maxlength: [80, 'Khu vực tối đa 80 ký tự'],
    },
    coverImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    membersCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    postsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

GroupSchema.index({ name: 'text', description: 'text', area: 'text' });
GroupSchema.index({ members: 1, updatedAt: -1 });

export const Group = mongoose.model<IGroup>('Group', GroupSchema);
export default Group;
