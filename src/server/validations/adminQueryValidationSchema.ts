import Joi from "joi";
import {
  PAGE_SIZE_OPTIONS,
  SORT_KEY_OPTIONS,
  SORT_ORDER_OPTIONS,
} from "~/common/constants";
import { ORDER_FILTER_KEYS } from "~/common/filters/orderFilterKeys";
import {
  isAlphaNumWithUnicodesWithSpaceDashRegex,
  isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex,
  loosenPhoneNumberRegex,
} from "~/common/regex/regex";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";
import { PaginationOperators, RegexOptions } from "~/common/types/common";

const VALUE_PATTERNS: Record<string, any> = {
  [ORDER_FILTER_KEYS.CUSTOMER_PHONE]: Joi.string().pattern(
    new RegExp(loosenPhoneNumberRegex),
  ),
  [STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME]: Joi.string()
    .trim()
    .min(1)
    .pattern(new RegExp(isAlphaNumWithUnicodesWithSpaceDashRegex))
    .messages({
      "string.empty": "PPSQ",
      "string.min": "PPSQ",
      "string.pattern.base": "PPSIF",
    }),
};

const filterItemSchema = Joi.object({
  filterKey: Joi.string()
    .trim()
    .required()
    .pattern(isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex)
    .messages({
      "string.pattern.base": "IFKVP",
    }),
  operator: Joi.string()
    .required()
    .valid(...Object.values(PaginationOperators))
    .messages({
      "any.only": "IFOPV",
    }),

  value: Joi.string()
    // .allow("")
    .required()
    .when("filterKey", {
      switch: Object.entries(VALUE_PATTERNS).map(([key, validation]) => ({
        is: key,
        then: validation,
      })),
      otherwise: Joi.string().pattern(
        isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex,
      ),
    })
    .messages({
      "string.pattern.base": "IFKVP",
    }),

  options: Joi.string()
    .valid(...Object.values(RegexOptions))
    .when("operator", {
      is: "regex",
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    })
    .messages({
      "any.only": "IFOV",
      "any.required": "IFOV",
      "any.unknown": "IFOV",
    }),
});

export const adminQueryValidationSchema = Joi.object({
  filter: Joi.array().items(filterItemSchema).optional(),
  size: Joi.number()
    .integer()
    .valid(...PAGE_SIZE_OPTIONS)
    .messages({
      "number.base": "PAIPS",
      "number.integer": "PAIPS",
      "any.only": "PAIPS",
    }),
  page: Joi.number().integer().min(1).messages({
    "number.base": "PAISPP",
    "number.integer": "PAISPP",
    "number.min": "PAISPP",
  }),
  sort: Joi.object({
    sortKey: Joi.string()
      .valid(...SORT_KEY_OPTIONS)
      .messages({
        "any.only": `PAISKO`,
      }),
    order: Joi.string()
      .valid(...SORT_ORDER_OPTIONS)
      .messages({
        "string.base": `PAIOKO`,
        "any.only": `PAIOKO`,
      }),
  }),
});
