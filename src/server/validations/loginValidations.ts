import Joi from "joi";
import { InputCredentials } from "~/common/types/common";

export const validateLogin = (inputCredentials: InputCredentials) => {
  const schema = Joi.object<InputCredentials>({
    email: Joi.string().required().email().messages({
      "string.empty": `ULEE`,
      "string.email": `ULIE`,
    }),
    password: Joi.string().required().min(8).max(30).messages({
      "string.empty": `ULEP`,
      "string.min": `ULMINP`,
      "string.max": `ULMAXP`,
    }),
  });
  return schema.validate(inputCredentials, { abortEarly: false });
};
