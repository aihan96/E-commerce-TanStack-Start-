import Joi from "joi";

export type UserForgottenPassword = {
  email: string;
};

export const validateUserForgottenPassword = (user: UserForgottenPassword) => {
  const schema = Joi.object({
    email: Joi.string().required().email().messages({
      "string.empty": `UFPEE`,
      "string.email": `UFPIE`,
    }),
  });
  return schema.validate(user, { abortEarly: false });
};
