import { m } from "~/paraglide/messages";
import {
  isAlphaWithUnicodesWithSpace,
  isAlphaWithUnicodesWithSpaceDash,
  isRequired,
} from "../validationRules/common";

export const createOrEditCategoryValidationRules = [
  ({ slug }: { slug: string }) =>
    isAlphaWithUnicodesWithSpaceDash(slug) || {
      slug: m["validationErrors.notValid"](),
    },
  ({ slug }: { slug: string }) =>
    isRequired(slug) || {
      slug: m["validationErrors.requiredField"](),
    },

  ({ categoryNameEn }: { categoryNameEn: string }) =>
    isAlphaWithUnicodesWithSpace(categoryNameEn) || {
      categoryNameEn: m["validationErrors.notValid"](),
    },
  ({ categoryNameEn }: { categoryNameEn: string }) =>
    isRequired(categoryNameEn) || {
      categoryNameEn: m["validationErrors.requiredField"](),
    },
  ({ categoryNameBg }: { categoryNameBg: string }) =>
    isAlphaWithUnicodesWithSpace(categoryNameBg) || {
      categoryNameBg: m["validationErrors.notValid"](),
    },
  ({ categoryNameBg }: { categoryNameBg: string }) =>
    isRequired(categoryNameBg) || {
      categoryNameBg: m["validationErrors.requiredField"](),
    },
];
