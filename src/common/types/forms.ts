import type { ValidationErrorItem } from "joi";

export interface ValidationErrorItemWithId extends ValidationErrorItem {
  id: string;
}

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectOptionWithNullValues = {
  value: null;
  label: null;
};

export type FilesWithProps = {
  id: string;
  isThumbnail: boolean;
  file: File;
};

export type Base64WithProps = {
  name: string;
  id: string;
  isThumbnail: boolean;
  file: string;
};
