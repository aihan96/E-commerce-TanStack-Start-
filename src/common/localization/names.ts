import { CountryCode } from "libphonenumber-js";
import { baseLocale, Locale } from "~/paraglide/runtime";

export type LocalizedName = {
  bg: string;
  en: string;
};

export const getLocalizedName = (
  name: LocalizedName | null | undefined,
  locale: string,
): string => name?.[locale === "bg" ? "bg" : "en"] ?? "";

export const mappedLocaleToCountryCode: Record<Locale, CountryCode> = {
  en: "GB",
  bg: "BG",
};

export const getCountryCodeFromLocale = (
  locale: Locale = baseLocale,
): CountryCode => {
  return mappedLocaleToCountryCode[locale];
};
