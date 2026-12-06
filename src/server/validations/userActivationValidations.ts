import Joi from "joi";
import { hexRegex } from "~/common/regex/regex";

export const validateUserActivation = (token: string) => {
  const schema = Joi.object({
    token: Joi.string().required().pattern(new RegExp(hexRegex)).messages({
      "string.empty": `IT`,
      "string.pattern.base": "IT",
    }),
  });
  return schema.validate({ token }, { abortEarly: false });
};
