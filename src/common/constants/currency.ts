export const CURRENCY = "EUR";

export const toMinorCurrency = (value: number | string) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
};

export const fromMinorCurrency = (value: number | string) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return 0;
  return num / 100;
};

export const toFixed = (value: number | string, fractionDigits: number = 2) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return "0".padEnd(fractionDigits + 1, "0");
  return (num / 100).toFixed(fractionDigits);
};
