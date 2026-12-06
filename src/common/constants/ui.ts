import type { SelectOption } from "../types/forms";

export const GridColSpan = { base: 12, sm: 6, md: 4, lg: 3 };

export const createMultiSelectOption = (value: string, label: string) => {
  return { value: value, label: label } as SelectOption;
};
