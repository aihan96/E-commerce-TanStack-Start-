import Joi from "joi";
import { CountryCode } from "libphonenumber-js";
import { isAlphaWithUnicodesWithSpaceDashRegex } from "~/common/regex/regex";
import { phoneValidation } from "./shared/phone";

export type UserProfile = {
  firstName: string;
  lastName: string;
  phone: string;
};

export type UserPasswordChange = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type UserAccountDeletion = {
  currentPassword: string;
};

export const validateUserProfile = (
  profile: UserProfile,
  countryCode: CountryCode,
) => {
  const schema = Joi.object({
    firstName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": "UPEFN",
        "string.pattern.base": "UPIFN",
      }),
    lastName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": "UPELN",
        "string.pattern.base": "UPILN",
      }),
    phone: phoneValidation(countryCode, {
      emptyErrorCode: "UPEPH",
      invalidErrorCode: "UPIPH",
    }),
  });

  return schema.validate(profile, { abortEarly: false });
};

export const validateUserPasswordChange = (
  passwordChange: UserPasswordChange,
) => {
  const schema = Joi.object({
    currentPassword: Joi.string().required().messages({
      "string.empty": "UCPEP",
    }),
    newPassword: Joi.string()
      .required()
      .min(8)
      .max(30)
      .invalid(Joi.ref("currentPassword"))
      .messages({
        "string.empty": "UCNPEP",
        "string.min": "UCNMINP",
        "string.max": "UCNMAXP",
        "any.invalid": "UCNSP",
      }),
    confirmPassword: Joi.string()
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({
        "string.empty": "UCCPEP",
        "any.only": "UCPNM",
      }),
  });

  return schema.validate(passwordChange, { abortEarly: false });
};

export const validateUserAccountDeletion = (
  accountDeletion: UserAccountDeletion,
) => {
  const schema = Joi.object({
    currentPassword: Joi.string().required().messages({
      "string.empty": "UDEPE",
    }),
  });

  return schema.validate(accountDeletion, { abortEarly: false });
};
