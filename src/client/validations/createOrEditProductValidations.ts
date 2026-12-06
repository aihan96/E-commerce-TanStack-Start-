import {
  FilesWithProps,
  SelectOption,
  SelectOptionWithNullValues,
} from "~/common/types/common";
import { m } from "~/paraglide/messages";
import {
  isAlphaNumWithUnicodesWithSpaceDash,
  isRequired,
  isRequiredArray,
  isRequiredFilesWithProps,
  isRequiredObject,
} from "../validationRules/common";

export const createOrEditProductValidations = (
  { skipFileValidation }: { skipFileValidation: boolean } = {
    skipFileValidation: false,
  },
) => [
  ({ productName }: { productName: string }) =>
    isAlphaNumWithUnicodesWithSpaceDash(productName) || {
      productName: m["validationErrors.productNameNotValid"](),
    },
  ({ productName }: { productName: string }) =>
    isRequired(productName) || {
      productName: m["validationErrors.productNameRequired"](),
    },
  ({
    productCategory,
  }: {
    productCategory: SelectOptionWithNullValues | SelectOption;
  }) =>
    isRequiredObject(productCategory) || {
      productCategory: m["validationErrors.productCategoryRequired"](),
    },
  ({
    productSubcategory,
  }: {
    productSubcategory: SelectOptionWithNullValues | SelectOption;
  }) =>
    isRequiredObject(productSubcategory) || {
      productSubcategory: m["validationErrors.productSubcategoryRequired"](),
    },
  ({ sizes }: { sizes: string[] }) =>
    isRequiredArray(sizes) || {
      sizes: m["validationErrors.sizesRequired"](),
    },
  ({ files }: { files: FilesWithProps[] }) => {
    if (skipFileValidation) return false;
    return (
      isRequiredFilesWithProps(files) || {
        files: m["validationErrors.filesRequired"](),
      }
    );
  },
];
