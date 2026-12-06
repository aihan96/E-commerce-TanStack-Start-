import { CountryCode } from "libphonenumber-js";
import {
  getCountryCodeFromLocale,
  mappedLocaleToCountryCode,
} from "~/common/localization/names";

export const getValidatedCountryCode = (countryCode: CountryCode) => {
  let selectedCountryCode = getCountryCodeFromLocale();
  if (Object.values(mappedLocaleToCountryCode).includes(countryCode)) {
    selectedCountryCode = countryCode;
  }
  return selectedCountryCode;
};
