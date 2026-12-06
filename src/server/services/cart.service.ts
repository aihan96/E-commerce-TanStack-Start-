import { mongoose } from "~/database/database";
import CartModel, { Cart } from "../models/cart.model";
import {
  CartResponse,
  IAddToCartResponse,
  IMergeLocalCartResponse,
  IRemoveFromCartResponse,
  NewCartItem,
  ServiceResponse,
} from "../types/common";
import { generalInternalServerError } from "../utils/errorObject.server";
import { serializeMongoose } from "../utils/mongoose";

const { Types } = mongoose;

export const getCart = async (
  userId: string,
): Promise<ServiceResponse<CartResponse>> => {
  try {
    const cart = await CartModel.findOne({ userId })
      .populate("items.product")
      .lean();
    if (!cart) {
      return generalInternalServerError("CNF", 404, { cart: [] });
    }
    return { cart: serializeMongoose(cart).items };
  } catch (error) {
    console.log("🚀 ~ getCart ~ error:", error);
    return generalInternalServerError("GCSWW", 500, {
      cart: [],
    });
  }
};

export const clearCart = async (userId: string) => {
  try {
    const cart = await CartModel.findOneAndUpdate(
      { userId },
      { $set: { items: [] } },
      { returnDocument: "after" },
    )
      .populate("items.product")
      .lean();
    if (!cart)
      return generalInternalServerError("CNF", 404, {
        cart: [],
      });
    return { cart: serializeMongoose(cart).items };
  } catch (error) {
    console.log("🚀 ~ clearCart ~ error:", error);
    return generalInternalServerError("CUCSWW", 500, {
      cart: [],
    });
  }
};

export const removeItemFromCart = async (
  userId: string,
  productId: string,
  size: string,
): Promise<ServiceResponse<IRemoveFromCartResponse>> => {
  try {
    const cart = await CartModel.findOneAndUpdate(
      { userId },
      { $pull: { items: { product: productId, size } } },
      { returnDocument: "after" },
    )
      .populate("items.product")
      .lean();

    if (!cart)
      return generalInternalServerError("CNF", 404, {
        cart: [],
      });

    return { cart: serializeMongoose(cart).items };
  } catch (error) {
    console.log("🚀 ~ removeItemFromCart ~ error:", error);
    return generalInternalServerError("RFCSWW", 500, {
      cart: [],
    });
  }
};

export const addItemToCart = async (
  { productId, size, quantity }: NewCartItem,
  userId: string,
): Promise<ServiceResponse<IAddToCartResponse>> => {
  try {
    const existingCart = await CartModel.findOne({ userId });
    const cart = existingCart ?? new CartModel({ userId, items: [] });

    const existing = cart.items.find(
      (item: Cart["items"][number]) =>
        item.product.toString() === productId && item.size === size,
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({
        product: new Types.ObjectId(productId),
        size,
        quantity,
      });
    }

    await cart.save();

    return await getCart(userId);
  } catch (error) {
    console.log("🚀 ~ addItemToCart ~ error:", error);
    return generalInternalServerError("ATCSWW", 500, {
      cart: [],
    });
  }
};

export const mergeLocalCart = async (
  userId: string,
  localItems: NewCartItem[],
): Promise<ServiceResponse<IMergeLocalCartResponse>> => {
  try {
    const cart = await CartModel.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId, items: [] } },
      {
        upsert: true,
        returnDocument: "after",
      },
    );

    for (const item of localItems) {
      const existing = cart.items.find(
        (i: Cart["items"][number]) =>
          i.product.toString() === item.productId && i.size === item.size,
      );
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        cart.items.push({
          product: new Types.ObjectId(item.productId),
          size: item.size,
          quantity: item.quantity,
        });
      }
    }

    await cart.save();

    return await getCart(userId);
  } catch (error) {
    console.log("🚀 ~ mergeLocalCart ~ error:", error);
    return generalInternalServerError("MLCSWW", 500, {
      cart: [],
    });
  }
};
