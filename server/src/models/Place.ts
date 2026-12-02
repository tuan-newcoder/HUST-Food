import mongoose, { Document, Schema, Types } from 'mongoose';
import { PLACE_CATEGORIES, PLACE_STATUSES } from '../constants/enums';

export interface IMenuItem {
  name: string;
  price: number;
  imageUrl?: string;
}

export interface IPlace extends Document {
  name: string;
  slug?: string;
  category: (typeof PLACE_CATEGORIES)[number];
  address: string;
  coverImage: string;
  images: string[];
  priceRange: {
    min: number;
    max: number;
  };
  openingHours: {
    open: string;
    close: string;
  };
  menu: IMenuItem[];
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  averageRatings: {
    taste: number;
    price: number;
    hygiene: number;
    service: number;
    overall: number;
  };
  totalReviews: number;
  bookmarksCount: number;
  createdBy: Types.ObjectId;
  status: (typeof PLACE_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
}

const PlaceSchema = new Schema<IPlace>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, trim: true, lowercase: true },
    category: {
      type: String,
      enum: PLACE_CATEGORIES,
      default: 'RESTAURANT',
      index: true,
    },
    address: { type: String, required: true, trim: true },
    coverImage: { type: String, required: true },
    images: [{ type: String }],
    priceRange: {
      min: { type: Number, required: true, min: 0 },
      max: { type: Number, required: true, min: 0 },
    },
    openingHours: {
      open: { type: String, default: '08:00' },
      close: { type: String, default: '22:00' },
    },
    menu: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        imageUrl: { type: String },
      },
    ],
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    averageRatings: {
      taste: { type: Number, default: 0 },
      price: { type: Number, default: 0 },
      hygiene: { type: Number, default: 0 },
      service: { type: Number, default: 0 },
      overall: { type: Number, default: 0, index: true },
    },
    totalReviews: { type: Number, default: 0 },
    bookmarksCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: PLACE_STATUSES,
      default: 'ACTIVE',
      index: true,
    },
  },
  { timestamps: true }
);

PlaceSchema.index({ location: '2dsphere' });
PlaceSchema.index({ category: 1, 'averageRatings.overall': -1 });
PlaceSchema.index({ name: 'text', address: 'text', 'menu.name': 'text' });

export const Place = mongoose.model<IPlace>('Place', PlaceSchema);
export default Place;
