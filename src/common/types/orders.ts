export const ORDER_STATUSES = {
  awaiting_delivery_price: "awaiting_delivery_price",
  pending: "pending",
  confirmed: "confirmed",
  processing: "processing",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
  refunded: "refunded",
} as const;

export type OrderStatus = keyof typeof ORDER_STATUSES;

export const PAYMENT_STATUSES = {
  unpaid: "unpaid",
  pending: "pending",
  paid: "paid",
  failed: "failed",
  refunded: "refunded",
} as const;

export type PaymentStatus = keyof typeof PAYMENT_STATUSES;

export const PAYMENT_METHODS = ["cod", "card", "bank_transfer"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DELIVERY_METHODS = ["address", "office", "locker"] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

export const COURIERS = [
  "speedy",
  "econt",
  "boxnow",
  "flat",
  "pending",
] as const;
