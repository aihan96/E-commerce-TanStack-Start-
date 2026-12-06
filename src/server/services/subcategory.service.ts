import CategoryModel from "../models/category.model";
import ProductModel from "../models/product.model";
import SubcategoryModel, { Subcategory } from "../models/subcategory.model";
import {
  ISubcategoriesResponse,
  ISubcategoryCreationResponse,
  ISubcategoryDeleteResponse,
  ISubcategoryResponse,
  ISubcategoryUpdateResponse,
  ServiceResponse,
  WithIdObject,
} from "../types/common";
import { generalInternalServerError } from "../utils/errorObject.server";
import { serializeMongoose } from "../utils/mongoose";
import { CreateEditSubcategory } from "../validations/createOrEditSubcategoryValidations";

const SUBCATEGORY_SLUG_ERROR_CODE = "SASD";

const getSubcategorySlugErrorCode = async (
  slug: string,
  excludedId?: string,
) => {
  const existingSubcategory = await SubcategoryModel.exists({
    slug,
    ...(excludedId ? { _id: { $ne: excludedId } } : {}),
  });

  return existingSubcategory
    ? generalInternalServerError(SUBCATEGORY_SLUG_ERROR_CODE, 409)
    : null;
};

export const getAllSubcategories = async (): Promise<
  ServiceResponse<ISubcategoriesResponse>
> => {
  try {
    const allSubcategories = await SubcategoryModel.find(
      {},
      {
        _id: 1,
        slug: 1,
        name: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ).lean();

    return {
      subcategories: allSubcategories.map((s) => serializeMongoose(s)),
    };
  } catch (error) {
    return generalInternalServerError("GASSWW", 500, { subcategories: [] });
  }
};

export const createSubcategory = async ({
  slug,
  subcategoryNameBg,
  subcategoryNameEn,
}: CreateEditSubcategory): Promise<
  ServiceResponse<ISubcategoryCreationResponse>
> => {
  try {
    const slugError = await getSubcategorySlugErrorCode(slug);
    if (slugError) return slugError;

    const newSubcategory = new SubcategoryModel({
      slug,
      name: { bg: subcategoryNameBg, en: subcategoryNameEn },
    });
    const createResponse = await newSubcategory.save();
    if (createResponse) {
      return { isCreationSuccess: true };
    }
    // enters catch block if subcategory creation fails for some reason
    throw new Error("Subcategory creation failed");
  } catch (error) {
    return generalInternalServerError("CSSWW", 500, {
      isCreationSuccess: false,
    });
  }
};

export const deactivateSubcategory = async (
  id: string,
): Promise<ServiceResponse<ISubcategoryDeleteResponse>> => {
  try {
    const response = await SubcategoryModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: "after" },
    );
    if (response) return { isDeleteSuccess: true };
    return generalInternalServerError("DSNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DSSWW", 500, { isDeleteSuccess: false });
  }
};

export const reactivateSubcategory = async (
  id: string,
): Promise<ServiceResponse<ISubcategoryDeleteResponse>> => {
  try {
    const response = await SubcategoryModel.findOneAndUpdate(
      { _id: id, isActive: false },
      { isActive: true },
      { returnDocument: "after" },
    );
    if (response) return { isDeleteSuccess: true };
    return generalInternalServerError("DSNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DSSWW", 500, { isDeleteSuccess: false });
  }
};

export const permanentlyDeleteSubcategory = async (
  id: string,
): Promise<ServiceResponse<ISubcategoryDeleteResponse>> => {
  const session = await SubcategoryModel.startSession();

  try {
    let deletedSubcategory: WithIdObject<Subcategory> | null = null;
    let hasProducts = false;

    await session.withTransaction(async () => {
      const subcategory = await SubcategoryModel.findOne({
        _id: id,
        isActive: false,
      }).session(session);

      if (!subcategory) return;

      hasProducts = !!(await ProductModel.exists({
        productSubcategory: subcategory._id,
      }).session(session));

      if (!hasProducts) {
        deletedSubcategory = await SubcategoryModel.findOneAndDelete({
          _id: id,
          isActive: false,
        }).session(session);
        await CategoryModel.updateMany(
          { subcategories: subcategory._id },
          { $pull: { subcategories: subcategory._id } },
          { session },
        );
      }
    });

    if (hasProducts) {
      return generalInternalServerError("DSCPU", 409, {
        isDeleteSuccess: false,
      });
    }
    if (deletedSubcategory) return { isDeleteSuccess: true };
    return generalInternalServerError("DSNF", 404, { isDeleteSuccess: false });
  } catch (error) {
    return generalInternalServerError("DSSWW", 500, { isDeleteSuccess: false });
  } finally {
    await session.endSession();
  }
};

export const getSubcategoryById = async (
  id: string,
): Promise<ServiceResponse<ISubcategoryResponse>> => {
  try {
    const subcategory = await SubcategoryModel.findOne(
      { _id: id },
      {
        _id: 1,
        slug: 1,
        name: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ).lean();
    if (subcategory) return { subcategory: serializeMongoose(subcategory) };
    return generalInternalServerError("GSBINF", 404, { subcategory: null });
  } catch (error) {
    return generalInternalServerError("GSBISWW", 500, { subcategory: null });
  }
};

export const updateSubcategory = async (
  id: string,
  subcategory: CreateEditSubcategory,
): Promise<ServiceResponse<ISubcategoryUpdateResponse>> => {
  try {
    const slugError = await getSubcategorySlugErrorCode(subcategory.slug, id);
    if (slugError) return slugError;

    const updatedSubcategory = await SubcategoryModel.findOneAndUpdate(
      { _id: id },
      {
        slug: subcategory.slug,
        name: {
          bg: subcategory.subcategoryNameBg,
          en: subcategory.subcategoryNameEn,
        },
      },
    );
    if (!updatedSubcategory)
      return generalInternalServerError("USNF", 404, {
        isUpdateSuccess: false,
      });
    return { isUpdateSuccess: true };
  } catch (error) {
    return generalInternalServerError("USSWW", 500, {
      isUpdateSuccess: false,
    });
  }
};
