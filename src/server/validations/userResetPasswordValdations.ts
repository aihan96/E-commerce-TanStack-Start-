import Joi from "joi";
import { hexRegex } from "~/common/regex/regex";

export type UserResetPassword = {
  email: string;
  token: string;
  password: string;
  confirmPassword: string;
};

export const validateUserResetPassword = (userData: UserResetPassword) => {
  const schema = Joi.object({
    token: Joi.string().required().pattern(new RegExp(hexRegex)).messages({
      "string.empty": `IT`,
      "string.pattern.base": "IT",
    }),
    email: Joi.string().required().email().messages({
      "string.empty": `UPREE`,
      "string.email": `UPRIE`,
    }),
    password: Joi.string().required().min(8).max(30).messages({
      "string.empty": `UPREP`,
      "string.min": `UPRMINP`,
      "string.max": `UPRMAXP`,
    }),
    confirmPassword: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "string.empty": `UPREP`,
        "any.only": `UPRPM`,
      }),
  });

  return schema.validate(userData, { abortEarly: false });
};
