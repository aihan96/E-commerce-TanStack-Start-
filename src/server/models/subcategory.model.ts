import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";
const { Schema, model, models } = mongoose;

// 1. Define schema FIRST
const SubcategorySchema = new Schema(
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
  },
  { timestamps: true },
);

// 2. Infer type FROM schema (single source of truth)
export type Subcategory = InferSchemaType<typeof SubcategorySchema>;

// 3. Model (reuse if already compiled)
const SubcategoryModel =
  (models.Subcategory as Model<Subcategory> | undefined) ??
  model<Subcategory>("Subcategory", SubcategorySchema);

export default SubcategoryModel;
