export const mongoDocumentIdRegex = /^[0-9a-fA-F]{24}$/;

export const isEmailRegex =
  /^(([^<>()\\[\]\\.,;:\s@"]+(\.[^<>()\\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export const isAlphaWithUnicodesRegex = /^[\p{L}\s]+$/u;
export const isAlphaWithUnicodesWithSpaceRegex = /^[\p{L}\s]+$/u;
export const isAlphaWithUnicodesWithSpaceDashRegex = /^[\p{L}\s-]+$/u;
export const isAlphaNumWithUnicodesWithSpaceDashRegex = /^[\p{L}\p{N}\s-]+$/u;
export const isAlphaNumWithUnicodesWithSpaceDashRegexWithEmptyString =
  /^[\p{L}\p{N}\s-]*$/u;
export const isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex =
  /^[\p{L}\p{N}\s_-]+$/u;
export const thumbnailRegex = /^[\p{L}\p{N}\s\-_~!@#$%^&(){}+=,;.\\[\]]+$/u;

export const onlyEnglishLetters = /^[a-zA-Z,]+$/;

export const hexRegex = /^[0-9A-Fa-f]+$/;

export const streetAddressRegex = /^[\p{L}\p{N}\s,.'#()\\/\-–—_:;°&+]+$/u;

export const loosenPhoneNumberRegex = /^\+?\d+$/;
