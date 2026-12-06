import { m } from "~/paraglide/messages";
import {
  isAlphaNumWithUnicodesWithSpaceDashWithEmptyString,
  isAlphaWithUnicodesWithSpaceDash,
  isRequired,
  isValidAddress,
  isValidEmail,
} from "../validationRules/common";

export const checkoutValidationRules = [
  // first name
  ({ firstName }: { firstName: string }) =>
    isAlphaWithUnicodesWithSpaceDash(firstName) || {
      firstName: m["validationErrors.notValid"](),
    },
  ({ firstName }: { firstName: string }) =>
    isRequired(firstName) || {
      firstName: m["validationErrors.requiredField"](),
    },
  // last name
  ({ lastName }: { lastName: string }) =>
    isAlphaWithUnicodesWithSpaceDash(lastName) || {
      lastName: m["validationErrors.notValid"](),
    },
  ({ lastName }: { lastName: string }) =>
    isRequired(lastName) || { lastName: m["validationErrors.requiredField"]() },
  // phone
  ({ phone }: { phone: string }) =>
    isRequired(phone) || { phone: m["validationErrors.requiredField"]() },
  // address
  ({ address }: { address: string }) =>
    isValidAddress(address) || { address: m["validationErrors.notValid"]() },
  ({ address }: { address: string }) =>
    isRequired(address) || { address: m["validationErrors.requiredField"]() },
  // email
  ({ email }: { email: string }) =>
    isValidEmail(email) || { email: m["validationErrors.emailNotValid"]() },
  ({ email }: { email: string }) =>
    isRequired(email) || { email: m["validationErrors.emailRequired"]() },
  // comments
  ({ comments }: { comments: string }) => {
    if (comments.trim() === "") return false;
    return (
      isAlphaNumWithUnicodesWithSpaceDashWithEmptyString(comments) || {
        comments: m["validationErrors.notValid"](),
      }
    );
  },
];
