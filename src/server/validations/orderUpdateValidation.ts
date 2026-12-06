import Joi from "joi";
import {
  COURIERS,
  DELIVERY_METHODS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "~/common/types/common";
import { mongoDocumentIdRegex } from "~/common/regex/regex";

export type OrderUpdateData = {
  id: string;
  status: (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];
  paymentStatus: (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES];
  paymentMethod: (typeof PAYMENT_METHODS)[number];
  delivery: {
    method?: (typeof DELIVERY_METHODS)[number] | null;
    courier?: (typeof COURIERS)[number] | null;
    address?: {
      street?: string | null;
    };
  };
  adminNotes?: string;
};

export const validateOrderUpdate = (order: OrderUpdateData) => {
  const schema = Joi.object({
    id: Joi.string()
      .required()
      .pattern(new RegExp(mongoDocumentIdRegex))
      .messages({
        "string.empty": "II",
        "string.pattern.base": "II",
      }),
    status: Joi.string()
      .valid(...Object.values(ORDER_STATUSES))
      .required()
      .messages({
        "any.only": "UOIV",
        "any.required": "UOIV",
        "string.base": "UOIV",
        "string.empty": "UOIV",
      }),
    paymentStatus: Joi.string()
      .valid(...Object.values(PAYMENT_STATUSES))
      .required()
      .messages({
        "any.only": "UOIV",
        "any.required": "UOIV",
        "string.base": "UOIV",
        "string.empty": "UOIV",
      }),
    paymentMethod: Joi.string()
      .valid(...PAYMENT_METHODS)
      .required()
      .messages({
        "any.only": "UOIV",
        "any.required": "UOIV",
        "string.base": "UOIV",
        "string.empty": "UOIV",
      }),
    delivery: Joi.object({
      method: Joi.string()
        .valid(...DELIVERY_METHODS)
        .allow(null)
        .messages({
          "any.only": "UOIV",
          "string.base": "UOIV",
        }),
      courier: Joi.string()
        .valid(...COURIERS)
        .allow(null)
        .messages({
          "any.only": "UOIV",
          "string.base": "UOIV",
        }),
      address: Joi.object({
        street: Joi.string()
          .allow("", null)
          .messages({ "string.base": "UOIV" }),
      })
        .unknown(false)
        .messages({ "object.unknown": "UOIV" }),
    })
      .required()
      .unknown(false)
      .messages({
        "any.required": "UOIV",
        "object.base": "UOIV",
        "object.unknown": "UOIV",
      }),
    adminNotes: Joi.string()
      .allow("")
      .messages({ "string.base": "UOIV" }),
  })
    .unknown(false)
    .messages({ "object.unknown": "UOIV" });

  return schema.validate(order, { abortEarly: false });
};
