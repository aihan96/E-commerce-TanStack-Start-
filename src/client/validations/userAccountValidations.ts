import { m } from "~/paraglide/messages";
import {
  isAlphaWithUnicodesWithSpaceDash,
  isRequired,
  isSame,
  maxLength,
  minLength,
} from "../validationRules/common";

export const userProfileValidationRules = [
  ({ firstName }: { firstName: string }) =>
    isAlphaWithUnicodesWithSpaceDash(firstName) || {
      firstName: m["validationErrors.notValid"](),
    },
  ({ firstName }: { firstName: string }) =>
    isRequired(firstName) || {
      firstName: m["validationErrors.requiredField"](),
    },
  ({ lastName }: { lastName: string }) =>
    isAlphaWithUnicodesWithSpaceDash(lastName) || {
      lastName: m["validationErrors.notValid"](),
    },
  ({ lastName }: { lastName: string }) =>
    isRequired(lastName) || {
      lastName: m["validationErrors.requiredField"](),
    },
  ({ phone }: { phone: string }) =>
    isRequired(phone) || {
      phone: m["validationErrors.requiredField"](),
    },
];

export const userPasswordChangeValidationRules = [
  ({ currentPassword }: { currentPassword: string }) =>
    isRequired(currentPassword) || {
      currentPassword: m["validationErrors.passwordRequired"](),
    },
  ({ newPassword }: { newPassword: string }) =>
    isRequired(newPassword) || {
      newPassword: m["validationErrors.passwordRequired"](),
    },
  ({ newPassword }: { newPassword: string }) =>
    minLength(8, newPassword) || {
      newPassword: m["validationErrors.invalidLength"](),
    },
  ({ newPassword }: { newPassword: string }) =>
    maxLength(30, newPassword) || {
      newPassword: m["validationErrors.invalidLength"](),
    },
  ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  }) =>
    currentPassword !== newPassword || {
      newPassword: m["validationErrors.newPasswordMustDiffer"](),
    },
  ({
    newPassword,
    confirmPassword,
  }: {
    newPassword: string;
    confirmPassword: string;
  }) =>
    isSame(newPassword, confirmPassword) || {
      confirmPassword: m["validationErrors.passwordMismatch"](),
    },
  ({ confirmPassword }: { confirmPassword: string }) =>
    isRequired(confirmPassword) || {
      confirmPassword: m["validationErrors.passwordRequired"](),
    },
];
