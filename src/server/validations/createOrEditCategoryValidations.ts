import { setResponseStatus } from "@tanstack/react-start/server";
import Joi from "joi";
import { SUPPORTED_IMAGE_MIME_TYPES } from "~/common/constants";
import {
  isAlphaWithUnicodesWithSpaceDashRegex,
  isAlphaWithUnicodesWithSpaceRegex,
  mongoDocumentIdRegex,
  thumbnailRegex,
} from "../../common/regex/regex";
import { FileWithGeneratedName } from "../types/common";
import {
  generateFileWithUniqueName,
  uploadHandler,
} from "../utils/fileOperations";
import { schemaValidationResponse } from "../utils/validationResponse";

export type CreateCategory = {
  id?: string;
  slug: string;
  categoryNameBg: string;
  categoryNameEn: string;
  selectedSubcategories: string[];
  files: FileWithGeneratedName[] | File[] | null;
  thumbnail: string;
};

export const validateCreateOrEditCategory = (
  createCategory: CreateCategory,
  isEditMode: boolean = false,
) => {
  const schema = Joi.object({
    slug: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": "CASE",
        "any.required": "CASE",
        "string.pattern.base": "CASI",
      }),
    categoryNameBg: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceRegex))
      .messages({
        "string.empty": `CAEN`,
        "string.pattern.base": "CAIF",
      }),
    categoryNameEn: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaWithUnicodesWithSpaceRegex))
      .messages({
        "string.empty": `CAEN`,
        "string.pattern.base": "CAIF",
      }),
    selectedSubcategories: Joi.array().items(
      Joi.string()
        .allow("")
        .pattern(new RegExp(mongoDocumentIdRegex))
        .messages({
          "string.pattern.base": "CAIFFFFFF",
        }),
    ),
    files: Joi.array()
      .min(0)
      .items(
        Joi.object().instance(File).messages({
          "object.instance": "CAIFU",
        }),
      ),
    thumbnail: Joi.string()
      .allow("")
      .pattern(new RegExp(thumbnailRegex))
      .messages({
        "string.pattern.base": "CAIT",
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
  return schema.validate(createCategory, { abortEarly: false });
};

export const getCreateOrEditCategoryData = async (
  data: FormData,
  isEditMode: boolean = false,
) => {
  const categoryData: CreateCategory = {
    id: data.get("id")?.toString() || "",
    slug: String(data.get("slug")),
    categoryNameBg: String(data.get("categoryNameBg")),
    categoryNameEn: String(data.get("categoryNameEn")),
    thumbnail: String(data.get("thumbnail")),
    // IMPORTANT: BECAUSE THE VALUE OF selectedSubcategories IS 1 STRING HOLDING ALL OF THE IDS, WE USE SPLIT METHOD
    // empty values are represented with empty string which returns error from the validator
    selectedSubcategories:
      data
        .get("selectedSubcategories")
        ?.toString()
        .split(",")
        .filter((value) => value !== "") || [],
    files: data
      .getAll("files")
      .filter((value): value is File => value instanceof File),
  };

  // first validate schema
  const schemaValidation = schemaValidationResponse<typeof categoryData>(
    validateCreateOrEditCategory(categoryData, isEditMode),
  );

  if ("isError" in schemaValidation && schemaValidation.isError) {
    setResponseStatus(400);
    return schemaValidation;
  }

  // filter images by type
  const files = categoryData.files ?? [];
  const filteredFiles = files.filter((file) =>
    SUPPORTED_IMAGE_MIME_TYPES.includes(file.type),
  );

  let renamedThumbnail = categoryData.thumbnail;
  const generatedFiles = filteredFiles.map((file) => {
    const generatedFile = generateFileWithUniqueName(file);
    if (file.name === categoryData.thumbnail) {
      renamedThumbnail = generatedFile.storedName;
    }
    return generatedFile;
  });

  const uploadFilesRes = await uploadHandler(generatedFiles);
  if (uploadFilesRes && "isError" in uploadFilesRes && uploadFilesRes.isError) {
    return uploadFilesRes;
  }

  const createCategory: CreateCategory = {
    id: categoryData.id,
    slug: categoryData.slug,
    categoryNameBg: categoryData.categoryNameBg,
    categoryNameEn: categoryData.categoryNameEn,
    thumbnail: renamedThumbnail,
    selectedSubcategories: categoryData.selectedSubcategories,
    files: generatedFiles,
  };
  return createCategory;
};
