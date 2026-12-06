import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { models, model, Schema } = mongoose;

// 1. Define schema (source of truth)
const RegistrationTokenSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    expirationTime: {
      type: String,
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

// 2. Infer base type
export type RegistrationToken = InferSchemaType<typeof RegistrationTokenSchema>;

// 3. Model
// Fixes TS type inference problem
const RegistrationTokenModel =
  (models.RegistrationToken as Model<RegistrationToken> | undefined) ??
  model<RegistrationToken>("RegistrationToken", RegistrationTokenSchema);

export default RegistrationTokenModel;
