import { Grid, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { CountryCode } from "libphonenumber-js";
import { useEffect, useState } from "react";
import CheckoutForm from "~/client/components/CheckoutForm/CheckoutForm";
import CheckoutProductsTable from "~/client/components/CheckoutProductsTable/CheckoutProductsTable";
import DeliveryOptions from "~/client/components/DeliveryOptions/DeliveryOptions";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import { useUserCartContext } from "~/client/context/userCartContext";
import { useUserContext } from "~/client/context/userContext";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useLocalCart from "~/client/hooks/useLocalCart";
import { useMutation } from "~/client/hooks/useMutation";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import { m } from "~/paraglide/messages";
import { removeItemFromCart } from "~/server/services/cart.service";
import { createOrder } from "~/server/services/order.service";
import { getProductById } from "~/server/services/product.service";
import {
  ICartItem,
  ICartItemWithProduct,
  IOrder,
  IOrderCreationResponse,
  IProductResponse,
  IRemoveFromCartResponse,
  NewCartItem,
} from "~/server/types/common";
import { getValidatedCountryCode } from "~/server/utils/countryCode";
import {
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import { validateCartItem } from "~/server/validations/cartValidations";
import {
  OrderCreation,
  validateCheckout,
} from "~/server/validations/checkoutValidations";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/shopping-cart")({
  component: RouteComponent,
  head: () => ({
    meta: seo({
      title: "Shopping cart | TanStack Commerce",
      description:
        "Review your selected products and complete checkout at TanStack Commerce.",
    }),
  }),
});

function RouteComponent() {
  const [cartItems, setCartItems] = useState<ICartItemWithProduct[]>([]);
  const [products, setProducts] = useState<IProductResponse["product"][]>([]);

  const { user } = useUserContext();
  const { userItems, setUserItems } = useUserCartContext();

  const { showSuccessNotification } = useCommonNotifications();
  const {
    localItems,
    isLoadedItems,
    resetLocalItems,
    handleRemoveFromLocalCart,
  } = useLocalCart();

  const { mutate: getProductByIdDataMutation } = useMutation<
    { data: string },
    IProductResponse
  >({
    fn: (data) => withThrowGuard(data, getProductByIdServerFn),
    onSuccess: async ({ data }) => {
      const { product } = data;
      const mappedProduct: IProductResponse["product"] = {
        ...product,
        _id: product._id,
        files: [],
        sizes: product.sizes,
        price: product.price,
        inStock: product.inStock,
        productName: product.productName,
        description: product.description ?? "",
        imagesUrlsFromAPI: product.imagesUrlsFromAPI,
        productCategory: {
          _id: product.productCategory._id,
          name: product.productCategory.name,
          slug: product.productCategory.slug,
        },
        productSubcategory: {
          _id: product.productSubcategory._id,
          name: product.productSubcategory.name,
        },
      };
      setProducts((prev) => [...prev, mappedProduct]);
    },
  });

  const { mutate: handleRemoveFromCartMutation } = useMutation<
    { data: ICartItem },
    IRemoveFromCartResponse
  >({
    fn: (vars) => withThrowGuard(vars, removeProductFromCartServerFn),
    onSuccess: async ({ data }) => {
      setUserItems(data.cart);
      showSuccessNotification(
        m["notifications.removedFromCart"](),
        m["notifications.addedToCartMessage"](),
      );
    },
  });

  const { mutate: placeOrderMutation } = useMutation<
    {
      data: {
        order: OrderCreation;
        countryCode: CountryCode;
        captchaToken: string;
      };
    },
    IOrderCreationResponse
  >({
    fn: (vars) => withThrowGuard(vars, placeOrderServerFn),
    onSuccess: async () => {
      resetCart();
      showSuccessNotification(
        m["notifications.orderPlacedSuccessfully"](),
        m["notifications.orderPlacedSuccessfullyMessage"](),
        false,
      );
    },
  });

  const resetCart = () => {
    user ? setUserItems([]) : resetLocalItems();
    setCartItems([]);
    setProducts([]);
  };

  const handleRemoveFromUserCart = ({
    size,
    productId,
    quantity,
    _id,
  }: ICartItem) => {
    handleRemoveFromCartMutation({
      data: {
        _id,
        productId,
        size,
        quantity,
      },
    });
  };

  const handleSubmitCheckoutForm = (
    orderData: IOrder,
    countryCode: CountryCode,
    captchaToken: string,
  ) => {
    const products = user ? userItems : cartItems;
    const mappedProducts: NewCartItem[] = products.map((product) => ({
      size: product.size,
      quantity: product.quantity,
      productId: product.product._id,
    }));
    const data: OrderCreation = {
      ...orderData,
      products: mappedProducts,
      userId: user?._id || "",
    };

    placeOrderMutation({
      data: { order: data, countryCode, captchaToken },
    });
  };

  const handleProductsPromises = async (
    promises: Promise<IProductResponse | undefined>[],
  ) => {
    const products = await Promise.all(promises);
    return products;
  };

  // fetch products from BE
  useEffect(() => {
    if (localItems.length && isLoadedItems && !user) {
      const promises = localItems
        .map((item) => getProductByIdDataMutation({ data: item.productId }));
      handleProductsPromises(promises);
    }
  }, [isLoadedItems]);

  // save to state fetched products and map them
  useEffect(() => {
    if (products.length && !cartItems.length) {
      const cartItems: ICartItemWithProduct[] = localItems.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        size: item.size,
        product: products.find(
          (product) => String(product._id) === item.productId,
        )!,
      }));
      setCartItems(cartItems);
    }
  }, [products]);

  const handleProductDelete = (item: ICartItem) => {
    const { _id } = item;
    if (!user) {
      handleRemoveFromLocalCart(_id);
      setCartItems((prev) => prev.filter((cartItem) => cartItem._id !== _id));
    }

    if (user) {
      handleRemoveFromUserCart(item);
    }
  };

  return !!cartItems.length || !!userItems.length ? (
    <>
      <Title mt={"xl"} ta="center">
        {m.shoppingCart()}
      </Title>
      <Grid mx={"xs"} my={"xl"}>
        <Grid.Col span={{ sm: 12, md: 6 }}>
          <CheckoutForm
            cartItems={cartItems}
            handleSubmitCheckoutForm={handleSubmitCheckoutForm}
          />
        </Grid.Col>
        <Grid.Col span={{ sm: 12, md: 6 }}>
          <CheckoutProductsTable
            cartItems={cartItems}
            handleProductDelete={handleProductDelete}
          />
        </Grid.Col>
      </Grid>
      <DeliveryOptions />
    </>
  ) : (
    <EmptyState />
  );
}

const getProductByIdServerFn = createServerFn({
  method: "GET",
})
  .middleware([databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data }) => {
    return withErrorGuard(data, (validId) => getProductById(validId.id));
  });

const removeProductFromCartServerFn = createServerFn({
  method: "POST",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator((data: ICartItem) => {
    const { _id, ...rest } = data;
    return schemaValidationResponse<typeof rest>(validateCartItem(rest));
  })
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data, (validData) =>
          removeItemFromCart(
            context.userId!,
            validData.productId,
            validData.size,
          ),
        ),
    );
  });

type PlaceOrderPayload = {
  order: OrderCreation;
  countryCode: CountryCode;
  captchaToken: string;
};

const placeOrderServerFn = createServerFn({
  method: "POST",
})
  .middleware([databaseMiddleware])
  .validator(({ order, countryCode, captchaToken }: PlaceOrderPayload) => ({
    order: schemaValidationResponse<typeof order>(
      validateCheckout(order, getValidatedCountryCode(countryCode)),
    ),
    captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "checkout",
    );
    if (captchaError) return captchaError;
    return await withErrorGuard(data.order, (validData) =>
      createOrder(validData),
    );
  });
