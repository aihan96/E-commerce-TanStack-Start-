import Joi from "joi";
import { CountryCode } from "libphonenumber-js";
import {
  isAlphaNumWithUnicodesWithSpaceDashRegexWithEmptyString,
  isAlphaWithUnicodesWithSpaceDashRegex,
  mongoDocumentIdRegex,
  streetAddressRegex,
} from "~/common/regex/regex";
import { IOrder, NewCartItem } from "../types/common";
import { cartItemValidationSchema } from "./cartValidations";
import { phoneValidation } from "./shared/phone";

export type OrderCreation = IOrder & {
  products: NewCartItem[];
  userId: string;
};

export const validateCheckout = (
  data: OrderCreation,
  countryCode: CountryCode,
) => {
  const schema = Joi.object({
    firstName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `CEFN`,
        "string.pattern.base": "CIFN",
      }),
    lastName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `CELN`,
        "string.pattern.base": "CILN",
      }),
    address: Joi.string()
      .required()
      .pattern(new RegExp(streetAddressRegex))
      .messages({
        "string.empty": `CEA`,
        "string.pattern.base": "CIA",
      }),
    email: Joi.string().required().email().messages({
      "string.empty": `CEE`,
      "string.email": `CIE`,
    }),
    comments: Joi.string()
      .allow("")
      .pattern(
        new RegExp(isAlphaNumWithUnicodesWithSpaceDashRegexWithEmptyString),
      )
      .messages({
        "string.empty": `CEE`,
        "string.email": `CIE`,
      }),
    products: Joi.array()
      .items(cartItemValidationSchema)
      .min(1)
      .required()
      .messages({
        "array.base": "CIP",
        "array.min": "MINP",
      }),
    phone: phoneValidation(countryCode, {
      emptyErrorCode: "CAEPH",
      invalidErrorCode: "CAIP",
    }),
    userId: Joi.string()
      .allow("")
      .pattern(new RegExp(mongoDocumentIdRegex))
      .messages({
        "string.pattern.base": "II",
      }),
  });

  return schema.validate(data, { abortEarly: false });
};
