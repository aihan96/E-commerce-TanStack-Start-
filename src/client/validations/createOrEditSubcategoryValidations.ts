import { m } from "~/paraglide/messages";
import {
  isAlphaWithUnicodesWithSpaceDash,
  isRequired,
} from "../validationRules/common";

export const createOrEditSubcategoryValidationRules = [
  ({ slug }: { slug: string }) =>
    isAlphaWithUnicodesWithSpaceDash(slug) || {
      slug: m["validationErrors.notValid"](),
    },
  ({ slug }: { slug: string }) =>
    isRequired(slug) || {
      slug: m["validationErrors.requiredField"](),
    },

  ({ subcategoryNameEn }: { subcategoryNameEn: string }) =>
    isAlphaWithUnicodesWithSpaceDash(subcategoryNameEn) || {
      subcategoryNameEn: m["validationErrors.notValid"](),
    },
  ({ subcategoryNameEn }: { subcategoryNameEn: string }) =>
    isRequired(subcategoryNameEn) || {
      subcategoryNameEn: m["validationErrors.requiredField"](),
    },
  ({ subcategoryNameBg }: { subcategoryNameBg: string }) =>
    isAlphaWithUnicodesWithSpaceDash(subcategoryNameBg) || {
      subcategoryNameBg: m["validationErrors.notValid"](),
    },
  ({ subcategoryNameBg }: { subcategoryNameBg: string }) =>
    isRequired(subcategoryNameBg) || {
      subcategoryNameBg: m["validationErrors.requiredField"](),
    },
];
