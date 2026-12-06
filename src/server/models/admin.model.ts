import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { Schema, model, models } = mongoose;

// 1. Define schema (source of truth)
const AdminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// 2. Infer base type
export type Admin = InferSchemaType<typeof AdminSchema>;

// 3. Model
// Fixes TS type inference problem
const AdminModel =
  (models.Admin as Model<Admin> | undefined) ??
  model<Admin>("Admin", AdminSchema);

export default AdminModel;
