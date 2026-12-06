import Joi from "joi";
import { CountryCode } from "libphonenumber-js";
const { isValidPhoneNumber, parsePhoneNumberFromString } =
  await import("libphonenumber-js");

export const phoneValidation = (
  countryCode: CountryCode,
  {
    emptyErrorCode,
    invalidErrorCode,
  }: { emptyErrorCode: string; invalidErrorCode: string },
) =>
  Joi.string()
    .required()
    .custom((value, helpers) => {
      const parsed = parsePhoneNumberFromString(value, countryCode);
      if (!parsed || !isValidPhoneNumber(parsed.number)) {
        return helpers.error("phone.invalid");
      }
      return parsed.number; // normalized E.164
    })
    .messages({
      "string.empty": emptyErrorCode,
      "phone.invalid": invalidErrorCode,
    });
