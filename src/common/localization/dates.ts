import { getLocale, Locale } from "~/paraglide/runtime";

const localeMap: Record<Locale, string> = {
  bg: "bg-BG",
  en: "en-GB",
};

export const formatDate = (date: string | Date): string => {
  const locale = getLocale();
  return new Intl.DateTimeFormat(localeMap[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};
