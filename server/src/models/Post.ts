import mongoose, { Document, Schema, Types } from 'mongoose';
import { POST_TYPES, POST_STATUSES, RECIPE_DIFFICULTIES } from '../constants/enums';

export interface IIngredient {
  name: string;
  amount: string;
}

export interface IRecipeStep {
  stepNumber: number;
  instruction: string;
  imageUrl?: string;
}

export interface IRecipeInfo {
  cookingTimeMinutes?: number;
  estimatedCost?: number;
  servings?: number;
  difficulty?: (typeof RECIPE_DIFFICULTIES)[number];
  ingredients?: IIngredient[];
  steps?: IRecipeStep[];
}

export interface IPost extends Document {
  authorId: Types.ObjectId;
  postType: (typeof POST_TYPES)[number];
  title: string;
  content: string;
  images: string[];
  tags: string[];
  placeId?: Types.ObjectId | null;
  groupId?: Types.ObjectId | null;
  recipeInfo?: IRecipeInfo;
  metrics: {
    yummyCount: number;
    commentsCount: number;
    savesCount: number;
  };
  status: (typeof POST_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    postType: {
      type: String,
      enum: POST_TYPES,
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    content: { type: String, required: true },
    images: [{ type: String }],
    tags: [{ type: String, trim: true, lowercase: true, index: true }],
    placeId: {
      type: Schema.Types.ObjectId,
      ref: 'Place',
      default: null,
      index: true,
    },
    groupId: {
      type: Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
      index: true,
    },
    recipeInfo: {
      cookingTimeMinutes: { type: Number, min: 0 },
      estimatedCost: { type: Number, min: 0 },
      servings: { type: Number, default: 1 },
      difficulty: { type: String, enum: RECIPE_DIFFICULTIES },
      ingredients: [{ name: String, amount: { type: String, default: '' } }],
      steps: [{ stepNumber: Number, instruction: String, imageUrl: String }],
    },
    metrics: {
      yummyCount: { type: Number, default: 0, min: 0 },
      commentsCount: { type: Number, default: 0, min: 0 },
      savesCount: { type: Number, default: 0, min: 0 },
    },
    status: {
      type: String,
      enum: POST_STATUSES,
      default: 'PUBLISHED',
      index: true,
    },
  },
  { timestamps: true }
);

PostSchema.index({ status: 1, postType: 1, createdAt: -1, _id: -1 });
PostSchema.index({ placeId: 1, createdAt: -1 });
PostSchema.index({ groupId: 1, _id: -1 });
PostSchema.index({
  title: 'text',
  content: 'text',
  'recipeInfo.ingredients.name': 'text',
});

export const Post = mongoose.model<IPost>('Post', PostSchema);
export default Post;
