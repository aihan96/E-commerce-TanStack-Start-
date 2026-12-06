import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { Schema, model, models, Types } = mongoose;

// 1. Define schema (source of truth)
const CategorySchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: {
        bg: { type: String, required: true },
        en: { type: String, required: true },
      },
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    thumbnail: {
      type: String,
    },
    files: [
      {
        type: String,
      },
    ],
    subcategories: [
      {
        type: Types.ObjectId,
        ref: "Subcategory",
      },
    ],
  },
  { timestamps: true },
);

CategorySchema.index({ subcategories: 1 });

// 2. Infer base type
export type Category = InferSchemaType<typeof CategorySchema>;

// 3. Model
// Fixes TS type inference problem
const CategoryModel =
  (models.Category as Model<Category> | undefined) ??
  model<Category>("Category", CategorySchema);

export default CategoryModel;
