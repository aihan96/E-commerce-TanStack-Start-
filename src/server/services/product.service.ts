import {
  DEFAULT_PAGE_SIZE,
  sizeOrder,
  toMinorCurrency,
} from "~/common/constants";
import { PaginationFilter, PaginationQuery } from "~/common/types/common";
import { mongoose } from "~/database/database";
import CategoryModel, { Category } from "../models/category.model";
import ProductModel, { Product } from "../models/product.model";
import SubcategoryModel, { Subcategory } from "../models/subcategory.model";
import {
  FileWithGeneratedName,
  IPaginatedProductsResponse,
  IProductCreationResponse,
  IProductDeleteResponse,
  IProductResponse,
  IProductUpdateResponse,
  ProductWithPopulatedRefs,
  ServiceResponse,
  WithIdString,
} from "../types/common";
import { getFilters } from "../utils/applyFilter";
import { defaultCategory, defaultSubcategory } from "../utils/defaultObjects";
import { generalInternalServerError } from "../utils/errorObject.server";
import { deleteArrayOfImages } from "../utils/fileOperations";
import { serializeMongoose } from "../utils/mongoose";
import { CreateOrEditProduct } from "../validations/createOrEditProductValidations";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";

const getMappedProduct = (productData: CreateOrEditProduct) => {
  return {
    ...productData,
    price: toMinorCurrency(productData.price),
    files: [],
    sizes: sortSizes(productData.sizes.split(",").map((size) => size)),
  };
};

const sortSizes = (sizes: string[]): string[] => {
  return sizes.sort((a, b) => {
    return sizeOrder.indexOf(a) - sizeOrder.indexOf(b);
  });
};

const hasValidProductReferences = async ({
  productCategory,
  productSubcategory,
}: Pick<CreateOrEditProduct, "productCategory" | "productSubcategory">) => {
  const [category, subcategory] = await Promise.all([
    CategoryModel.findOne({
      _id: productCategory,
      isActive: { $ne: false },
      subcategories: productSubcategory,
    }).select({ _id: 1 }),
    SubcategoryModel.findOne({
      _id: productSubcategory,
      isActive: { $ne: false },
    }).select({ _id: 1 }),
  ]);

  return !!category && !!subcategory;
};

export const createProduct = async (
  productData: CreateOrEditProduct,
): Promise<ServiceResponse<IProductCreationResponse>> => {
  try {
    if (!(await hasValidProductReferences(productData))) {
      return generalInternalServerError("PAIRC", 400, {
        isCreationSuccess: false,
      });
    }

    const mappedProductData = getMappedProduct(productData);
    const newProduct = new ProductModel(mappedProductData);
    const createResponse = await newProduct.save();
    if (createResponse)
      return {
        isCreationSuccess: true,
      };
    // enters catch block if product creation fails for some reason
    throw new Error("product creation failed");
  } catch (error) {
    console.error("🚀 ~ error:", error);
    return generalInternalServerError("CPSWW", 500, {
      isCreationSuccess: false,
    });
  }
};

const resolveStorefrontFilters = async (
  filter: PaginationFilter[],
): Promise<PaginationFilter[] | null> => {
  const filtersWithResolvedSlugs = await Promise.all(
    filter.map(async (filterOption) => {
      if (
        filterOption.filterKey ===
        STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG
      ) {
        const category = await CategoryModel.findOne({
          slug: filterOption.value,
        })
          .select({ _id: 1 })
          .lean();

        return category
          ? {
              ...filterOption,
              filterKey: "productCategory",
              value: category._id,
            }
          : null;
      }

      if (
        filterOption.filterKey ===
        STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG
      ) {
        const subcategory = await SubcategoryModel.findOne({
          slug: filterOption.value,
        })
          .select({ _id: 1 })
          .lean();

        return subcategory
          ? {
              ...filterOption,
              filterKey: "productSubcategory",
              value: subcategory._id,
            }
          : null;
      }

      return filterOption;
    }),
  );

  if (filtersWithResolvedSlugs.some((filterOption) => filterOption === null)) {
    return null;
  }

  return filtersWithResolvedSlugs.filter(
    (filterOption): filterOption is PaginationFilter => filterOption !== null,
  );
};

const getPaginatedProducts = async (
  {
    size = DEFAULT_PAGE_SIZE,
    page = 0,
    sort = [],
    filter = [],
  }: PaginationQuery,
  resolveFilters: (
    filters: PaginationFilter[],
  ) => Promise<PaginationFilter[] | null> = async (filters) => filters,
): Promise<ServiceResponse<IPaginatedProductsResponse>> => {
  try {
    const resolvedFilters = await resolveFilters(filter);
    if (resolvedFilters === null) {
      return { products: [], totalPages: 0, size, page };
    }

    const { zeroBasedPage, appliedFilters } = getFilters(
      page,
      resolvedFilters,
      "and",
    );
    const totalPages = Math.ceil(
      (await ProductModel.countDocuments(appliedFilters)) / size,
    );
    const offset = totalPages === 1 ? 0 : zeroBasedPage * size;
    const products = await ProductModel.find(appliedFilters)
      .limit(size)
      .skip(offset)
      .sort(
        sort.reduce(
          (acc, curr) => ({ ...acc, [curr.sortKey]: curr.order }),
          {},
        ),
      )
      .populate("productSubcategory", {
        _id: 1,
        name: 1,
      })
      .populate("productCategory", {
        _id: 1,
        name: 1,
        slug: 1,
      })
      .lean();
    const mappedProductsForMissingPopulatedModels = products.map((product) => {
      const productCategory = product.productCategory
        ? {
            ...product.productCategory,
            _id: product.productCategory._id.toString(),
          }
        : {
            _id: defaultCategory._id.toString(),
            name: defaultCategory.name,
            slug: defaultCategory.slug,
          };

      const productSubcategory = product.productSubcategory
        ? {
            ...product.productSubcategory,
            _id: product.productSubcategory._id.toString(),
          }
        : {
            _id: defaultSubcategory._id.toString(),
            name: defaultSubcategory.name,
          };

      const normalizedProduct = {
        ...product,
        _id: product._id.toString(),
        productCategory,
        productSubcategory,
      };

      return serializeMongoose(
        normalizedProduct,
      ) as WithIdString<ProductWithPopulatedRefs>;
    });
    return {
      products: mappedProductsForMissingPopulatedModels,
      totalPages,
      size,
      page: totalPages === 1 ? 0 : page,
    };
  } catch (error) {
    console.log("🚀 ~ error:", error);
    return generalInternalServerError("GACSWW", 500, {
      products: [],
      totalPages: 0,
      size: 0,
      page: 0,
    });
  }
};

export const getPaginatedAdminProducts = (query: PaginationQuery) =>
  getPaginatedProducts(query);

export const getPaginatedStorefrontProducts = (query: PaginationQuery) =>
  getPaginatedProducts(query, resolveStorefrontFilters);

export const getProductById = async (
  id: string,
  withProductsFromSameCategory: boolean = false,
): Promise<ServiceResponse<IProductResponse>> => {
  try {
    const product = (await ProductModel.findById(id)
      .populate("productSubcategory", {
        _id: 1,
        name: 1,
      })
      .populate("productCategory", {
        _id: 1,
        name: 1,
        slug: 1,
      })
      .lean()) as
      | (WithIdString<Product> & {
          productCategory?: WithIdString<Category> | null;
          productSubcategory?: WithIdString<Subcategory> | null;
        })
      | null;

    if (!product) {
      return generalInternalServerError("GPBINF", 404, { product: null });
    }

    const normalizedProduct = {
      ...product,
      productCategory: product.productCategory ?? defaultCategory,
      productSubcategory: product.productSubcategory ?? defaultSubcategory,
    };

    const serializedProduct = serializeMongoose(
      normalizedProduct,
    ) as WithIdString<ProductWithPopulatedRefs>;

    if (withProductsFromSameCategory) {
      const randomProductsFromSameCategory = await ProductModel.aggregate([
        {
          $match: {
            productCategory: new mongoose.Types.ObjectId(
              normalizedProduct.productCategory._id,
            ),
            _id: { $ne: new mongoose.Types.ObjectId(normalizedProduct._id) },
          },
        },
        { $sample: { size: 12 } },
      ]);

      const serializedRandomProducts = randomProductsFromSameCategory.map(
        (randomProduct) => serializeMongoose(randomProduct),
      ) as ProductWithPopulatedRefs[];

      return {
        product: serializedProduct,
        randomProductsFromSameCategory: serializedRandomProducts,
      } as ServiceResponse<IProductResponse>;
    }

    return { product: serializedProduct };
  } catch (error) {
    console.error("🚀 ~ error:", error);
    return generalInternalServerError("GPBISWW", 500, { product: null });
  }
};

export const updateProduct = async (
  id: string,
  editedProduct: CreateOrEditProduct,
): Promise<ServiceResponse<IProductUpdateResponse>> => {
  try {
    const productById = (await ProductModel.findById(id)) as Product | null;
    if (!productById)
      return generalInternalServerError("UPNF", 404, {
        isUpdateSuccess: false,
      });
    if (!(await hasValidProductReferences(editedProduct))) {
      return generalInternalServerError("PAIRC", 400, {
        isUpdateSuccess: false,
      });
    }
    const uploadedFiles = editedProduct.files.map((file) => {
      const generatedFile = file as FileWithGeneratedName;
      return generatedFile.storedName ?? file.name;
    });
    const existingFiles = editedProduct.imagesUrlsFromAPI.map((file) => file);
    const combinedUploadedAndExistingFiles = [
      ...uploadedFiles,
      ...existingFiles,
    ];
    const currentAvailableFiles = productById.imagesUrlsFromAPI.map(
      (file) => file,
    );
    const filesToBeRemoved = currentAvailableFiles.filter(
      (file) => !combinedUploadedAndExistingFiles.includes(file),
    );

    if (!!filesToBeRemoved.length) {
      await deleteArrayOfImages(filesToBeRemoved);
    }

    const updatedProduct = getMappedProduct(editedProduct);
    updatedProduct.imagesUrlsFromAPI = combinedUploadedAndExistingFiles;
    const updateResponse = await ProductModel.findByIdAndUpdate(
      id,
      updatedProduct,
    );

    if (updateResponse) return { isUpdateSuccess: true };
    // enters catch block if product update fails for some reason
    throw new Error("product update failed");
  } catch (error) {
    console.error("🚀 ~ error:", error);
    return generalInternalServerError("USSWW", 500, { isUpdateSuccess: false });
  }
};

export const deleteProduct = async (
  id: string,
): Promise<ServiceResponse<IProductDeleteResponse>> => {
  try {
    const deletedProduct = await ProductModel.findByIdAndDelete(id).lean();
    if (!deletedProduct)
      return generalInternalServerError("DPNF", 404, {
        isDeleteSuccess: false,
      });

    const deleteFilesResponse = await deleteArrayOfImages(
      deletedProduct?.imagesUrlsFromAPI ?? [],
    );

    // handle edit case in general for images as well
    if (deleteFilesResponse && deletedProduct) return { isDeleteSuccess: true };
    // enters catch block if product deletion fails for some reason
    throw new Error("product deletion failed");
  } catch (error) {
    console.error("🚀 ~ error:", error);
    return generalInternalServerError("DPSWW", 500, { isDeleteSuccess: false });
  }
};
