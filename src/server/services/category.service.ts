import { setResponseStatus } from "@tanstack/react-start/server";
import CategoryModel, { Category } from "../models/category.model";
import ProductModel from "../models/product.model";
import { Subcategory } from "../models/subcategory.model";
import {
  ICategoriesResponse,
  ICategoryCreationResponse,
  ICategoryDeleteResponse,
  ICategoryResponse,
  ICategoryUpdateResponse,
  ServiceResponse,
  WithIdObject,
} from "../types/common";
import { generalInternalServerError } from "../utils/errorObject.server";
import { deleteFile } from "../utils/fileOperations";
import { serializeMongoose } from "../utils/mongoose";
import { CreateCategory } from "../validations/createOrEditCategoryValidations";

type PopulatedCategory = Omit<WithIdObject<Category>, "subcategories"> & {
  subcategories: WithIdObject<Subcategory>[];
};

const CATEGORY_SLUG_ERROR_CODE = "CASD";

const getCategorySlugErrorCode = async (slug: string, excludedId?: string) => {
  const existingCategory = await CategoryModel.exists({
    slug,
    ...(excludedId ? { _id: { $ne: excludedId } } : {}),
  });

  return existingCategory
    ? generalInternalServerError(CATEGORY_SLUG_ERROR_CODE, 409)
    : null;
};

const getMappedCategory = (categoryData: CreateCategory) => ({
  files: [],
  slug: categoryData.slug,
  name: {
    bg: categoryData.categoryNameBg,
    en: categoryData.categoryNameEn,
  },
  subcategories: categoryData.selectedSubcategories,
  thumbnail:
    (categoryData.files !== null && categoryData.files[0]?.name) ||
    categoryData.thumbnail,
});

const deleteOldThumbnailIfExists = async (
  oldThumbnail: Category["thumbnail"],
  responseObj: any,
) => {
  if (oldThumbnail) {
    return await deleteFile(oldThumbnail);
  } else {
    setResponseStatus(200);
    return responseObj;
  }
};

export const createCategory = async (
  categoryData: CreateCategory,
): Promise<ServiceResponse<ICategoryCreationResponse>> => {
  try {
    const slugError = await getCategorySlugErrorCode(categoryData.slug);
    if (slugError) return slugError;

    const newCategory = new CategoryModel(getMappedCategory(categoryData));
    const createResponse = await newCategory.save();
    if (createResponse) {
      return { isCreationSuccess: true };
    }
    // enters catch block if category creation fails for some reason
    throw new Error("Category creation failed");
  } catch (error) {
    return generalInternalServerError("CCSWW", 500, {
      isCreationSuccess: false,
    });
  }
};

export const getAllCategories = async (
  withThumbnail: boolean = false,
): Promise<ServiceResponse<ICategoriesResponse>> => {
  try {
    const inclusions: Partial<
      Record<keyof CreateCategory | "_id" | "name" | "isActive", 0 | 1>
    > = {
      _id: 1,
      slug: 1,
      name: 1,
      isActive: 1,
    };
    if (withThumbnail) {
      inclusions["thumbnail"] = 1;
    }
    const allCategories = (await CategoryModel.find({}, inclusions)
      .populate("subcategories", {
        _id: 1,
        slug: 1,
        name: 1,
        isActive: 1,
      })
      .lean()) as unknown as PopulatedCategory[];
    return {
      categories: allCategories.map((category) => {
        const activeSubcategories = (category.subcategories ?? []).filter(
          (subcategory) => subcategory.isActive !== false,
        );

        return serializeMongoose({
          ...category,
          subcategories: activeSubcategories,
        });
      }),
    };
  } catch (error) {
    console.log("🚀 ~ getAllCategories ~ error:", error);
    return generalInternalServerError("GACSWW", 500, { categories: [] });
  }
};

export const deactivateCategory = async (
  id: string,
): Promise<ServiceResponse<ICategoryDeleteResponse>> => {
  try {
    const deletedCategory = await CategoryModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: "after" },
    );
    if (deletedCategory) {
      return { isDeleteSuccess: true };
    }
    return generalInternalServerError("DCNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DCSWW", 500, { isDeleteSuccess: false });
  }
};

export const reactivateCategory = async (
  id: string,
): Promise<ServiceResponse<ICategoryDeleteResponse>> => {
  try {
    const reactivatedCategory = await CategoryModel.findOneAndUpdate(
      { _id: id, isActive: false },
      { isActive: true },
      { returnDocument: "after" },
    );
    if (reactivatedCategory) return { isDeleteSuccess: true };
    return generalInternalServerError("DCNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DCSWW", 500, { isDeleteSuccess: false });
  }
};

export const permanentlyDeleteCategory = async (
  id: string,
): Promise<ServiceResponse<ICategoryDeleteResponse>> => {
  const session = await CategoryModel.startSession();

  try {
    let deletedCategory: WithIdObject<Category> | null = null;
    let hasProducts = false;

    await session.withTransaction(async () => {
      const category = await CategoryModel.findOne({
        _id: id,
        isActive: false,
      }).session(session);

      if (!category) return;

      hasProducts = !!(await ProductModel.exists({
        productCategory: category._id,
      }).session(session));

      if (!hasProducts) {
        deletedCategory = await CategoryModel.findOneAndDelete({
          _id: id,
          isActive: false,
        }).session(session);
      }
    });

    if (hasProducts) {
      return generalInternalServerError("DCCPU", 409, {
        isDeleteSuccess: false,
      });
    }
    if (deletedCategory) return { isDeleteSuccess: true };
    return generalInternalServerError("DCNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DCSWW", 500, { isDeleteSuccess: false });
  } finally {
    await session.endSession();
  }
};

export const getCategoryById = async (
  id: string,
): Promise<ServiceResponse<ICategoryResponse>> => {
  try {
    const category = (await CategoryModel.findOne(
      { _id: id },
      {
        _id: 1,
        slug: 1,
        name: 1,
        thumbnail: 1,
      },
    )
      .populate("subcategories", {
        _id: 1,
        name: 1,
        isActive: 1,
      })
      .lean()) as PopulatedCategory | null;

    if (category) {
      return {
        category: {
          ...serializeMongoose(category),
          subcategories: (category.subcategories ?? []).map((subcategory) =>
            serializeMongoose(subcategory),
          ),
        },
      };
    }

    return generalInternalServerError("GCBINF", 404, { category: null });
  } catch (error) {
    return generalInternalServerError("GCBISWW", 500, { category: null });
  }
};

export const updateCategory = async (
  id: string,
  categoryData: CreateCategory,
): Promise<ServiceResponse<ICategoryUpdateResponse>> => {
  try {
    const slugError = await getCategorySlugErrorCode(categoryData.slug, id);
    if (slugError) return slugError;

    const mappedCategory = getMappedCategory(categoryData);
    // the document by default as it was before the update
    const updatedCategory = await CategoryModel.findByIdAndUpdate(
      id,
      mappedCategory,
    );
    if (!updatedCategory) {
      return generalInternalServerError("UCNF", 404, {
        isUpdateSuccess: false,
      });
    }

    if (
      !!updatedCategory.thumbnail &&
      !!mappedCategory.thumbnail &&
      updatedCategory.thumbnail !== mappedCategory.thumbnail
    ) {
      return await deleteOldThumbnailIfExists(updatedCategory.thumbnail, {
        isUpdateSuccess: true,
      });
    }
    return { isUpdateSuccess: true };
  } catch (error) {
    return generalInternalServerError("UCSWW", 500, { isUpdateSuccess: false });
  }
};
