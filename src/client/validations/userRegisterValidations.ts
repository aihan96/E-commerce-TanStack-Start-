import { m } from "~/paraglide/messages";
import {
  isAlphaWithUnicodesWithSpaceDash,
  isRequired,
  isSame,
  isValidEmail,
  maxLength,
  minLength,
} from "../validationRules/common";

export const userRegisterValidationRules = [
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
      password: "validationErrors.passwordRequired",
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
