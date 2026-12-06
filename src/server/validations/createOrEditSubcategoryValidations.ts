import Joi from "joi";
import {
  isAlphaWithUnicodesWithSpaceDashRegex,
  mongoDocumentIdRegex,
} from "../../common/regex/regex";

export type CreateEditSubcategory = {
  id?: string;
  slug: string;
  subcategoryNameBg: string;
  subcategoryNameEn: string;
};

export const validateCreateOrEditSubcategory = (
  createSubcategory: CreateEditSubcategory,
  isEditMode: boolean = false,
) => {
  const schema = Joi.object({
    slug: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": "SASE",
        "any.required": "SASE",
        "string.pattern.base": "SASI",
      }),
    subcategoryNameBg: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `SAEN`,
        "string.pattern.base": "SAIF",
      }),
    subcategoryNameEn: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `SAEN`,
        "string.pattern.base": "SAIF",
      }),
    id: isEditMode
      ? Joi.string()
          .required()
          .pattern(new RegExp(mongoDocumentIdRegex))
          .messages({
            "string.empty": `II`,
            "string.pattern.base": "II",
          })
      : Joi.string()
          .allow("")
          .pattern(new RegExp(mongoDocumentIdRegex))
          .messages({
            "string.pattern.base": "II",
          }),
  });
  return schema.validate(createSubcategory, { abortEarly: false });
};
