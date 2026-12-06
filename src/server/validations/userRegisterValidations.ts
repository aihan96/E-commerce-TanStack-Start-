import Joi from "joi";
import { CountryCode } from "libphonenumber-js";
import { isAlphaWithUnicodesWithSpaceDashRegex } from "~/common/regex/regex";
import { phoneValidation } from "./shared/phone";

export type UserRegister = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

export const validateUserRegister = (
  user: UserRegister,
  countryCode: CountryCode,
) => {
  const schema = Joi.object({
    firstName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `UREFN`,
        "string.pattern.base": "URIF",
      }),
    lastName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `URELN`,
        "string.pattern.base": "URIF",
      }),
    email: Joi.string().required().email().messages({
      "string.empty": `UREE`,
      "string.email": `URIE`,
    }),
    phone: phoneValidation(countryCode, {
      emptyErrorCode: "UREPH",
      invalidErrorCode: "URIP",
    }),
    password: Joi.string().required().min(8).max(30).messages({
      "string.empty": `UREP`,
      "string.min": `URMINP`,
      "string.max": `URMAXP`,
    }),
    confirmPassword: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "string.empty": `UREP`,
        "any.only": "URPM",
      }),
  });

  return schema.validate(user, { abortEarly: false });
};
