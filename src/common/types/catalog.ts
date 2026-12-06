import type {
  FilesWithProps,
  SelectOption,
  SelectOptionWithNullValues,
} from "./forms";

export type Product = {
  sizes: string[];
  inStock: boolean;
  productName: string;
  description: string;
  price: string | number;
  files: FilesWithProps[];
  imagesUrlsFromAPI: string[];
  productCategory: SelectOptionWithNullValues | SelectOption;
  productSubcategory: SelectOptionWithNullValues | SelectOption;
};

export interface ICategory {
  slug: string;
  categoryNameBg: string;
  categoryNameEn: string;
  selectedSubcategories: string[];
  files: FilesWithProps[] | null;
  thumbnail: string;
}
