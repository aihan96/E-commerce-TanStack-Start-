import Joi from "joi";
import { mongoDocumentIdRegex, onlyEnglishLetters } from "~/common/regex/regex";
import { NewCartItem } from "../types/common";

// used also in checkout page
export const cartItemValidationSchema = Joi.object({
  size: Joi.string()
    .required()
    .pattern(new RegExp(onlyEnglishLetters))
    .messages({
      "string.empty": `PAES`,
      "string.pattern.base": "PAIS",
    }),
  quantity: Joi.number().integer().min(1).required().messages({
    "number.base": "PAIQ",
    "number.integer": "PAIQ",
    "number.min": "PAIQ",
  }),
  productId: Joi.string()
    .required()
    .pattern(new RegExp(mongoDocumentIdRegex))
    .required()
    .messages({
      "string.empty": `II`,
      "string.pattern.base": "II",
    }),
});

const cartItemsValidationSchema = Joi.array()
  .items(cartItemValidationSchema)
  .min(1)
  .required()
  .messages({
    "array.base": "ICI",
    "array.min": "ICI",
  });

export const validateCartItem = (cartItem: NewCartItem) => {
  return cartItemValidationSchema.validate(cartItem, { abortEarly: false });
};

export const validateCartItems = (cartItem: NewCartItem[]) => {
  return cartItemsValidationSchema.validate(cartItem, { abortEarly: false });
};
