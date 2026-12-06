import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { models, model, Schema } = mongoose;

// 1. Define schema (source of truth)
const ForgottenPasswordTokenSchema = new Schema(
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
export type ForgottenPasswordToken = InferSchemaType<
  typeof ForgottenPasswordTokenSchema
>;

// 3. Model
// Fixes TS type inference problem
const ForgottenPasswordTokenModel =
  (models.ForgottenPasswordToken as
    | Model<ForgottenPasswordToken>
    | undefined) ??
  model<ForgottenPasswordToken>(
    "ForgottenPasswordToken",
    ForgottenPasswordTokenSchema,
  );

export default ForgottenPasswordTokenModel;
