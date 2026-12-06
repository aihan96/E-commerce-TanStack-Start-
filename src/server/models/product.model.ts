import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { models, model, Schema } = mongoose;

// 1. Define schema (source of truth)
const ProductSchema = new Schema(
  {
    inStock: {
      type: Boolean,
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    productCategory: {
      type: mongoose.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    productSubcategory: {
      type: mongoose.Types.ObjectId,
      ref: "Subcategory",
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    sizes: [
      {
        type: String,
        required: true,
      },
    ],
    imagesUrlsFromAPI: [
      {
        type: String,
        required: false,
      },
    ],

    description: {
      type: String,
      required: false,
    },
    files: [
      {
        type: String,
        required: true,
      },
    ],
  },
  { timestamps: true },
);

ProductSchema.index({ productCategory: 1 });
ProductSchema.index({ productSubcategory: 1 });

// 2. Infer base type
export type Product = InferSchemaType<typeof ProductSchema>;

// 3. Model
// Fixes TS type inference problem
const ProductModel =
  (models.Product as Model<Product> | undefined) ??
  model<Product>("Product", ProductSchema);

export default ProductModel;
