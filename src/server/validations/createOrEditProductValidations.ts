import { setResponseStatus } from "@tanstack/react-start/server";
import Joi from "joi";
import { SUPPORTED_IMAGE_MIME_TYPES } from "~/common/constants";
import {
  isAlphaNumWithUnicodesWithSpaceDashRegex,
  mongoDocumentIdRegex,
  onlyEnglishLetters,
  thumbnailRegex,
} from "../../common/regex/regex";
import { FileWithGeneratedName } from "../types/common";
import {
  generateFileWithUniqueName,
  uploadHandler,
} from "../utils/fileOperations";
import { schemaValidationResponse } from "../utils/validationResponse";

export type CreateOrEditProduct = {
  id?: string;
  productName: string;
  productCategory: string;
  productSubcategory: string;
  thumbnail: string;
  price: string;
  sizes: string;
  description: string;
  imagesUrlsFromAPI: string[];
  inStock: boolean;
  files: FileWithGeneratedName[] | File[];
};

export const validateCreateOrEditProduct = (
  productData: CreateOrEditProduct,
  isEditMode: boolean,
) => {
  const schema = Joi.object({
    productName: Joi.string()
      .required()
      .pattern(new RegExp(isAlphaNumWithUnicodesWithSpaceDashRegex))
      .messages({
        "string.empty": `PAEPN`,
        "string.pattern.base": "PAPNIF",
      }),
    productCategory: Joi.string()
      .required()
      .pattern(new RegExp(mongoDocumentIdRegex))
      .messages({
        "string.empty": `PAECI`,
        "string.pattern.base": "PAICIF",
      }),
    productSubcategory: Joi.string()
      .required()
      .pattern(new RegExp(mongoDocumentIdRegex))
      .messages({
        "string.empty": `PAESI`,
        "string.pattern.base": "PAISIF",
      }),
    price: Joi.number().positive().messages({
      "number.positive": "PAIP",
    }),
    sizes: Joi.string()
      .required()
      .pattern(new RegExp(onlyEnglishLetters))
      .messages({
        "string.empty": `PAES`,
        "string.pattern.base": "PAIS",
      }),
    description: Joi.string().allow(""),
    thumbnail: Joi.string().pattern(new RegExp(thumbnailRegex)).messages({
      "string.pattern.base": "PAITFN",
    }),
    inStock: Joi.boolean().required().messages({
      "boolean.empty": "PAIIS",
    }),
    files: Joi.array()
      .items(
        Joi.object().instance(File).messages({
          "object.instance": "PAIFF",
        }),
      )
      .messages({
        "array.min": "PAEF",
      }),
    imagesUrlsFromAPI: Joi.array()
      .items(
        Joi.string().allow("").pattern(new RegExp(thumbnailRegex)).messages({
          "string.pattern.base": "PAIIFN",
        }),
      )
      .min(0),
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
  return schema.validate(productData, { abortEarly: false });
};

export const getCreateOrEditProductData = async (
  data: FormData,
  isEditMode: boolean = false,
) => {
  const inStock = JSON.parse(String(data.get("inStock"))) as {
    inStock: boolean;
  };
  const files = data
    .getAll("files")
    .filter((value): value is File => value instanceof File);
  const filteredFiles = files.filter((file) =>
    SUPPORTED_IMAGE_MIME_TYPES.includes(file.type),
  );
  const imagesUrlsFromAPIData = data.getAll("imagesUrlsFromAPI") ?? [];
  const thumbnail = data.get("thumbnail")?.toString()!;
  const generatedFiles = filteredFiles.map((file) =>
    generateFileWithUniqueName(file, thumbnail),
  );
  const thumbnailInNewUploadedFiles = generatedFiles.find(
    (file) => file.isThumbnail === true,
  );
  let selectedThumbnail = "";
  if (isEditMode) {
    const thumbnailInImagesUrlsFromAPI = imagesUrlsFromAPIData.find(
      (fileName) => fileName === thumbnail,
    );
    if (!!thumbnailInImagesUrlsFromAPI)
      selectedThumbnail = thumbnailInImagesUrlsFromAPI as string;
    if (!!thumbnailInNewUploadedFiles)
      selectedThumbnail = thumbnailInNewUploadedFiles?.storedName;
  } else {
    selectedThumbnail =
      thumbnailInNewUploadedFiles?.storedName ?? generatedFiles[0].storedName;
  }

  const product: CreateOrEditProduct = {
    id: data.get("id")?.toString() || "",
    productName: data.get("productName")?.toString()!,
    productCategory: data.get("productCategory")?.toString()!,
    productSubcategory: data.get("productSubcategory")?.toString()!,
    price: data.get("price")?.toString()!,
    sizes: data.get("sizes")?.toString()!,
    description: data.get("description")?.toString() ?? "",
    inStock: inStock.inStock,
    thumbnail: selectedThumbnail,
    imagesUrlsFromAPI: isEditMode
      ? (imagesUrlsFromAPIData as string[])
      : generatedFiles.map((generatedFile) => generatedFile.storedName),
    files: generatedFiles,
  };

  // first validate schema
  const schemaValidation = schemaValidationResponse<typeof product>(
    validateCreateOrEditProduct(product, isEditMode),
  );

  if ("isError" in schemaValidation && schemaValidation.isError) {
    setResponseStatus(400);
    return schemaValidation;
  }

  const uploadFilesRes = await uploadHandler(product.files);
  if (uploadFilesRes && "isError" in uploadFilesRes && uploadFilesRes.isError) {
    return uploadFilesRes;
  }

  return product;
};
