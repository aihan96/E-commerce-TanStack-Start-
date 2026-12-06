import { m } from "~/paraglide/messages";
import {
  isRequired,
  isValidEmail,
  maxLength,
  minLength,
} from "../validationRules/common";

export const userLoginValidationRules = [
  ({ email }: { email: string }) =>
    isValidEmail(email) || { email: m["validationErrors.emailNotValid"]() },
  ({ email }: { email: string }) =>
    isRequired(email) || { email: m["validationErrors.emailRequired"]() },
  ({ password }: { password: string }) =>
    minLength(8, password) || {
      password: m["validationErrors.invalidLength"](),
    },
  ({ password }: { password: string }) =>
    maxLength(30, password) || {
      password: m["validationErrors.invalidLength"](),
    },
  ({ password }: { password: string }) =>
    isRequired(password) || {
      password: m["validationErrors.passwordRequired"](),
    },
];
