import { InferSchemaType, Model } from "mongoose";
import { CURRENCY } from "~/common/constants";
import {
  COURIERS,
  DELIVERY_METHODS,
  DeliveryMethod,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PaymentMethod,
} from "~/common/types/common";
import { mongoose } from "~/database/database";

const { models, model, Schema, Types } = mongoose;

export const generateOrderCode = (length = 10) => {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => charset[byte % charset.length]).join("");
};

const CustomerSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const OrderProductSchema = new Schema({
  productId: {
    type: Types.ObjectId,
    ref: "Product",
    required: true,
  },
  size: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
});

const OrderSchema = new Schema(
  {
    orderCode: {
      type: String,
      default: generateOrderCode,
      required: true,
      unique: true,
    },
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: false,
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUSES),
      default: ORDER_STATUSES.awaiting_delivery_price,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUSES),
      default: PAYMENT_STATUSES.unpaid,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "cod" satisfies PaymentMethod,
      required: true,
    },
    customer: {
      type: CustomerSchema,
      required: true,
    },
    products: { type: [OrderProductSchema], default: [] },
    delivery: {
      method: {
        type: String,
        enum: DELIVERY_METHODS,
        default: "address" satisfies DeliveryMethod,
        required: false,
      },
      courier: {
        type: String,
        enum: COURIERS,
        required: false,
      },
      address: {
        city: {
          type: String,
          trim: true,
        },
        postalCode: {
          type: String,
          trim: true,
        },
        street: {
          type: String,
          trim: true,
        },
        streetNumber: {
          type: String,
          trim: true,
        },
        notes: {
          type: String,
          trim: true,
        },
      },
    },
    totals: {
      subtotalMinor: {
        type: Number,
        required: true,
        min: 0,
      },
      deliveryPriceMinor: {
        type: Number,
        min: 0,
        default: null,
      },
      discountMinor: {
        type: Number,
        min: 0,
        default: 0,
      },
      totalMinor: {
        type: Number,
        min: 0,
        default: null,
      },
      currency: {
        type: String,
        enum: [CURRENCY],
        required: true,
        default: CURRENCY,
      },
    },
    adminNotes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export type Order = InferSchemaType<typeof OrderSchema>;

const OrderModel =
  (models.Order as Model<Order> | undefined) ??
  model<Order>("Order", OrderSchema);

export default OrderModel;
