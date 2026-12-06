import { Types } from "mongoose";
import {
  ValidationErrorItemWithId,
} from "~/common/types/common";
import { Admin } from "../models/admin.model";
import { Category } from "../models/category.model";
import { Product } from "../models/product.model";
import { Subcategory } from "../models/subcategory.model";
import { User } from "../models/user.model";
import type { Order as OrderModelType } from "../models/order.model";

// Common & Extended Types
export interface DeleteResponse {
  isDeleteSuccess: boolean;
}

export interface UpdateResponse {
  isUpdateSuccess: boolean;
}

export interface CreationResponse {
  isCreationSuccess: boolean;
}

export interface SuccessResponse {
  isSuccess: boolean;
}

export interface IPaginatedResponse {
  totalPages: number;
  size: number;
  page: number;
}

export type ErrorResponse = {
  errors: ValidationErrorItemWithId[];
  isError: boolean;
};
export type ServiceResponse<T> = T | ErrorResponse;

export type WithIdObject<T> = T & {
  _id: Types.ObjectId;
};

export type Serialized<T> = T extends Types.ObjectId
  ? string
  : T extends Date
    ? string
    : T extends Array<infer U>
      ? Serialized<U>[]
      : T extends object
        ? {
            [K in keyof T]: Serialized<T[K]>;
          }
        : T;

export type WithIdString<T> = Serialized<T> & {
  _id: string;
};

export type FileWithGeneratedName = File & {
  storedName: string;
  isThumbnail: boolean;
};

// Admin
export interface IAdminSigninResponse extends SuccessResponse {}
export interface IAdminLogoutResponse extends SuccessResponse {}
export interface IAdminDataResponse {
  admin: Pick<Admin, "email" | "name" | "isAdmin"> | null;
}

// Category
export interface ICategoryDeleteResponse extends DeleteResponse {}
export interface ICategoryUpdateResponse extends UpdateResponse {}
export interface ICategoryCreationResponse extends CreationResponse {}
export type CategoryWithPopulatedSubcategories = Omit<
  WithIdString<Category>,
  "subcategories"
> & {
  subcategories: WithIdString<Subcategory>[];
};
export interface ICategoryResponse {
  category: CategoryWithPopulatedSubcategories | null;
}
export interface ICategoriesResponse {
  categories: Pick<
    CategoryWithPopulatedSubcategories,
    "_id" | "slug" | "name" | "isActive" | "subcategories" | "thumbnail"
  >[];
}

// Subcategory
export interface ISubcategoryCreationResponse extends CreationResponse {}
export interface ISubcategoryUpdateResponse extends UpdateResponse {}
export interface ISubcategoryDeleteResponse extends DeleteResponse {}
export interface ISubcategoriesResponse {
  subcategories: WithIdString<Subcategory>[];
}
export interface ISubcategoryResponse {
  subcategory: WithIdString<Subcategory> | null;
}

// Product
export interface IProductCreationResponse extends CreationResponse {}
export interface IProductUpdateResponse extends UpdateResponse {}
export interface IProductDeleteResponse extends DeleteResponse {}
export type ProductWithPopulatedRefs = Omit<
  WithIdString<Product>,
  "productCategory" | "productSubcategory"
> & {
  productCategory: Pick<WithIdString<Category>, "_id" | "name" | "slug">;
  productSubcategory: Pick<WithIdString<Subcategory>, "_id" | "name">;
};
export interface IProductResponse {
  product: WithIdString<ProductWithPopulatedRefs>;
  randomProductsFromSameCategory?: ProductWithPopulatedRefs[];
}
export interface IPaginatedProductsResponse extends IPaginatedResponse {
  products: WithIdString<ProductWithPopulatedRefs>[];
}

// User
export interface IUserSignInResponse extends SuccessResponse {}
export interface IUserSignUpResponse extends SuccessResponse {}
export interface IUserLogoutResponse extends SuccessResponse {}
export interface IUserProfileUpdateResponse extends UpdateResponse {}
export interface IUserChangePasswordResponse extends SuccessResponse {}
export interface IUserDeleteAccountResponse extends SuccessResponse {}
export interface IUserActivationResponse {
  activation: boolean;
}
export interface IUserForgottenPasswordResponse {
  sendForgottenPasswordEmail: boolean;
}
export interface IUserResetPasswordResponse {
  resetPasswordSuccess: boolean;
}
export interface IUserData {
  user: Omit<WithIdString<User>, "password"> | null;
}

// Cart
export interface CartResponse {
  cart: ICartItemWithProduct[];
}
export type NewCartItem = Omit<ICartItem, "_id">;
export interface IAddToCartResponse extends CartResponse {}
export interface IRemoveFromCartResponse extends CartResponse {}
export interface IMergeLocalCartResponse extends CartResponse {}

// Cart Items
export interface ICartItem {
  _id: string;
  size: string;
  quantity: number;
  productId: string;
}

export interface ICartItemWithProduct {
  _id: string;
  size: string;
  quantity: number;
  product: IProductResponse["product"];
}

// Order
export interface IOrderCreationResponse extends CreationResponse {}
export interface IOrderUpdateResponse extends UpdateResponse {}
export interface IOrderResponse {
  order: WithIdString<Order> | null;
}
export interface IPaginatedOrdersResponse extends IPaginatedResponse {
  orders: (Omit<WithIdString<Order>, "products"> & {
    products: (WithIdString<Order>["products"][number] & {
      thumbnail: string | null;
    })[];
  })[];
}
export interface IOrder {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  comments: string;
}

export type Order = Omit<OrderModelType, "products"> & {
  products: {
    productId: Types.ObjectId;
    size: string;
    quantity: number;
  }[];
};
