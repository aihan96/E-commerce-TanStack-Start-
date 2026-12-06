import type { Product } from "../types/catalog";

export const getImageUrl = (fileName: string) =>
  `/api/images/${encodeURIComponent(fileName)}`;
export const PUBLIC_IMAGES_URL = "/images/";

export const SUPPORTED_IMAGE_FORMATS = [
  {
    extensions: [".jpg", ".jpeg"],
    contentType: "image/jpeg",
    acceptedUploadTypes: ["image/jpeg", "image/jpg"],
  },
  {
    extensions: [".png"],
    contentType: "image/png",
    acceptedUploadTypes: ["image/png"],
  },
] as const;

export const SUPPORTED_IMAGE_MIME_TYPES: string[] = Array.from(
  new Set(
    SUPPORTED_IMAGE_FORMATS.flatMap(
      ({ acceptedUploadTypes }) => acceptedUploadTypes,
    ),
  ),
);

export const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

export const productInitialValues: Product = {
  sizes: [],
  files: [],
  price: "0",
  inStock: false,
  productName: "",
  description: "",
  imagesUrlsFromAPI: [],
  productCategory: { value: null, label: null },
  productSubcategory: { value: null, label: null },
};
