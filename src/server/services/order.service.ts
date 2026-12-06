import { DEFAULT_PAGE_SIZE } from "~/common/constants";
import { ORDER_FILTER_KEYS } from "~/common/filters/orderFilterKeys";
import { PaginationQuery } from "~/common/types/common";
import { mongoose } from "~/database/database";
import OrderModel, { generateOrderCode } from "../models/order.model";
import ProductModel from "../models/product.model";
import {
  IOrderCreationResponse,
  IOrderResponse,
  IOrderUpdateResponse,
  IPaginatedOrdersResponse,
  ServiceResponse,
} from "../types/common";
import { getFilters } from "../utils/applyFilter";
import { generalInternalServerError } from "../utils/errorObject.server";
import { serializeMongoose } from "../utils/mongoose";
import { OrderCreation } from "../validations/checkoutValidations";
import { OrderUpdateData } from "../validations/orderUpdateValidation";
import { clearCart } from "./cart.service";

const { Types } = mongoose;

export const createOrder = async (
  orderData: OrderCreation,
): Promise<ServiceResponse<IOrderCreationResponse>> => {
  try {
    const productIds = orderData.products.map((item) => item.productId);
    const productDocuments = await ProductModel.find({
      _id: { $in: productIds },
    }).lean();

    const productMap = new Map(
      productDocuments.map((product) => [String(product._id), product]),
    );

    const subtotalMinor = orderData.products.reduce((total, item) => {
      const product = productMap.get(item.productId);

      if (!product) {
        return total;
      }

      return total + Number(product.price) * item.quantity;
    }, 0);

    const orderPayload = {
      ...(orderData.userId
        ? { userId: new Types.ObjectId(orderData.userId) }
        : {}),
      orderCode: generateOrderCode(),
      paymentMethod: "cod" as const,
      customer: {
        firstName: orderData.firstName,
        lastName: orderData.lastName,
        email: orderData.email,
        phone: orderData.phone,
      },
      products: orderData.products.map(({ productId, size, quantity }) => ({
        productId: new Types.ObjectId(productId),
        size,
        quantity,
      })),
      delivery: {
        address: {
          street: orderData.address,
          notes: orderData.comments || undefined,
        },
      },
      totals: {
        subtotalMinor,
      },
    } satisfies Parameters<typeof OrderModel.create>[0];

    const createdOrder = await OrderModel.create(orderPayload);

    if (orderData.userId) {
      await clearCart(orderData.userId);
    }

    if (createdOrder) {
      return { isCreationSuccess: true };
    }
    // throw error just in order to get tto catch block
    throw new Error("Order creation failed");
  } catch (error) {
    console.error("🚀 ~ createOrder ~ error:", error);
    return generalInternalServerError("OCSWW", 500, {
      isCreationSuccess: false,
    });
  }
};

export const getPaginatedOrders = async (
  {
    size = DEFAULT_PAGE_SIZE,
    page = 0,
    sort = [],
    filter = [],
  }: PaginationQuery,
  userId?: string,
): Promise<ServiceResponse<IPaginatedOrdersResponse>> => {
  try {
    const { zeroBasedPage, appliedFilters } = getFilters(page, filter, "and", {
      [ORDER_FILTER_KEYS.CUSTOMER_PHONE]: "customer.phone",
    });
    // If userId is provided, we want to filter orders by that userId, otherwise we use the applied filters from the request
    const queryFilters = userId
      ? { userId: new Types.ObjectId(userId) }
      : appliedFilters;

    const totalPages = Math.ceil(
      (await OrderModel.countDocuments(queryFilters)) / size,
    );
    const offset = totalPages === 1 ? 0 : zeroBasedPage * size;
    const orders = await OrderModel.find(queryFilters)
      .limit(size)
      .skip(offset)
      .sort(
        sort.reduce(
          (acc, curr) => ({ ...acc, [curr.sortKey]: curr.order }),
          {},
        ),
      )
      .lean();

    const productIds = [
      ...new Set(
        orders.flatMap((order) =>
          order.products.map((product) => String(product.productId)),
        ),
      ),
    ];
    const products = productIds.length
      ? await ProductModel.find({ _id: { $in: productIds } })
          .select({ thumbnail: 1 })
          .lean()
      : [];
    const thumbnailsByProductId = new Map(
      products.map((product) => [String(product._id), product.thumbnail]),
    );

    const serializedOrders = orders.map((order) => {
      const serializedOrder = serializeMongoose(order);
      return {
        ...serializedOrder,
        products: serializedOrder.products.map((product) => ({
          ...product,
          thumbnail: thumbnailsByProductId.get(product.productId) ?? null,
        })),
      };
    });

    return {
      orders: serializedOrders,
      totalPages,
      size,
      page: totalPages === 1 ? 0 : page,
    };
  } catch (error) {
    console.log("🚀 ~ getPaginatedOrders ~ error:", error);
    return generalInternalServerError("", 500, {
      orders: [],
      totalPages: 0,
      size: 0,
      page: 0,
    });
  }
};

export const getOrderById = async (
  id: string,
): Promise<ServiceResponse<IOrderResponse>> => {
  try {
    const order = await OrderModel.findById(id).lean();

    if (order) return { order: serializeMongoose(order) };

    return generalInternalServerError("GOBINF", 404, { order: null });
  } catch (error) {
    console.error("🚀 ~ getOrderById ~ error:", error);
    return generalInternalServerError("GOBISWW", 500, { order: null });
  }
};

export const updateOrder = async ({
  id,
  delivery,
  ...orderData
}: OrderUpdateData): Promise<ServiceResponse<IOrderUpdateResponse>> => {
  try {
    const fieldsToUpdate = {
      ...orderData,
      ...(delivery.method !== undefined && {
        "delivery.method": delivery.method,
      }),
      ...(delivery.courier !== undefined && {
        "delivery.courier": delivery.courier,
      }),
      ...(delivery.address?.street !== undefined && {
        "delivery.address.street": delivery.address.street,
      }),
    };
    const updatedOrder = await OrderModel.findByIdAndUpdate(
      id,
      { $set: fieldsToUpdate },
      { runValidators: true },
    );

    if (!updatedOrder) {
      return generalInternalServerError("UONF", 404, {
        isUpdateSuccess: false,
      });
    }

    return { isUpdateSuccess: true };
  } catch (error) {
    console.error("🚀 ~ updateOrder ~ error:", error);
    return generalInternalServerError("UOSWW", 500, {
      isUpdateSuccess: false,
    });
  }
};
