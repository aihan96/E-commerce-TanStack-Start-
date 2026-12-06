import { m } from "~/paraglide/messages";
import {
  isRequired,
  isSame,
  isValidEmail,
  maxLength,
  minLength,
} from "../validationRules/common";

export const resetPasswordValidationRules = [
  // email
  ({ email }: { email: string }) =>
    isValidEmail(email) || { email: m["validationErrors.emailNotValid"]() },
  ({ email }: { email: string }) =>
    isRequired(email) || { email: m["validationErrors.emailRequired"]() },
  // password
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
  // confirm password
  ({
    password,
    confirmPassword,
  }: {
    password: string;
    confirmPassword: string;
  }) =>
    isSame(password, confirmPassword) || {
      confirmPassword: m["validationErrors.passwordMismatch"](),
    },
  ({ confirmPassword }: { confirmPassword: string }) =>
    isRequired(confirmPassword) || {
      confirmPassword: m["validationErrors.passwordRequired"](),
    },
];
