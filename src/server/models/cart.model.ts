import { InferSchemaType, Model } from "mongoose";
import { mongoose } from "~/database/database";

const { models, Schema, Types } = mongoose;

// 1. Define schema (source of truth)
const CartSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one cart per user, also auto-indexes this field
    },
    items: [
      {
        product: {
          type: Types.ObjectId,
          ref: "Product",
          required: true,
        },
        size: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],
  },
  { timestamps: true },
);

// 2. Infer base type
export type Cart = InferSchemaType<typeof CartSchema>;

// 3. Model
// Fixes TS type inference problem
const existingCartModel = models.Cart as Model<Cart> | undefined;
if (existingCartModel && !existingCartModel.schema.path("items.product")) {
  mongoose.deleteModel("Cart");
}

const CartModel =
  (models.Cart as Model<Cart> | undefined) ??
  mongoose.model<Cart>("Cart", CartSchema);
export default CartModel;
