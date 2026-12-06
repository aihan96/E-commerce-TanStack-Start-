import { m } from "~/paraglide/messages";
import { isRequired, isValidEmail } from "../validationRules/common";

export const userForgottenPasswordValidationRules = [
  ({ email }: { email: string }) =>
    isValidEmail(email) || { email: m["validationErrors.emailNotValid"]() },
  ({ email }: { email: string }) =>
    isRequired(email) || { email: m["validationErrors.emailRequired"]() },
];
