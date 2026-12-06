import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { models, model, Schema } = mongoose;

// 1. Define schema (source of truth)
const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// 2. Infer base type
export type User = InferSchemaType<typeof UserSchema>;

// 3. Model
// Fixes TS type inference problem
const UserModel =
  (models.User as Model<User> | undefined) ??
  model<User>("User", UserSchema);

export default UserModel;
