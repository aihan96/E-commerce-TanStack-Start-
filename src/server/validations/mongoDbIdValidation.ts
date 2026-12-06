import Joi from "joi";
import { mongoDocumentIdRegex } from "~/common/regex/regex";

export type MongoDbId = {
  id: string;
};

export const validateMongoDbId = (id: string) => {
  const schema = Joi.object({
    id: Joi.string()
      .required()
      .pattern(new RegExp(mongoDocumentIdRegex))
      .messages({
        "string.empty": `II`,
        "string.pattern.base": "II",
      }),
  });
  return schema.validate({ id }, { abortEarly: false });
};
