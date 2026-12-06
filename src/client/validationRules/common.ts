import {
  isAlphaNumWithUnicodesWithSpaceDashRegex,
  isAlphaNumWithUnicodesWithSpaceDashRegexWithEmptyString,
  isAlphaWithUnicodesRegex,
  isAlphaWithUnicodesWithSpaceDashRegex,
  isAlphaWithUnicodesWithSpaceRegex,
  isEmailRegex,
  streetAddressRegex,
} from "~/common/regex/regex";
import { FilesWithProps } from "~/common/types/common";

export function isRequired(value: string) {
  return value != null && value.trim().length > 0;
}

export function isSame(value1: string, value2: string) {
  return value1 === value2;
}

export function minLength(length: number, value: string) {
  return value.length >= length;
}

export function maxLength(length: number, value: string) {
  return value.length <= length;
}

export function isRequiredObject(obj: { value: any }) {
  return obj.value != null && obj.value.trim().length > 0;
}

export function isRequiredFilesWithProps(files: FilesWithProps[]) {
  return !!files.length;
}

export function isRequiredArray(arr: string[]) {
  return !!arr.length;
}

export function isValidEmail(email: string) {
  return isEmailRegex.test(String(email).toLowerCase());
}

export function isAlphaWithUnicodes(str: string) {
  return isAlphaWithUnicodesRegex.test(str);
}

export function isAlphaWithUnicodesWithSpace(str: string) {
  return isAlphaWithUnicodesWithSpaceRegex.test(str);
}

export function isAlphaWithUnicodesWithSpaceDash(str: string) {
  return isAlphaWithUnicodesWithSpaceDashRegex.test(str);
}

export function isAlphaNumWithUnicodesWithSpaceDash(str: string) {
  return isAlphaNumWithUnicodesWithSpaceDashRegex.test(str);
}

export function isValidAddress(str: string) {
  return streetAddressRegex.test(str);
}

export function isAlphaNumWithUnicodesWithSpaceDashWithEmptyString(
  str: string
) {
  return isAlphaNumWithUnicodesWithSpaceDashRegexWithEmptyString.test(str);
}
