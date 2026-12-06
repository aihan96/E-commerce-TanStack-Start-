import {
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Image,
  NumberInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { CSSProperties, useState } from "react";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperType } from "swiper/types";
import Lightbox, { Slide } from "yet-another-react-lightbox";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import ImageMagnifier from "~/client/components/ImageMagnifier/ImageMagnifier";
import ProductsCarousel from "~/client/components/ProductsCarousel/ProductsCarousel";
import { useUserCartContext } from "~/client/context/userCartContext";
import { useUserContext } from "~/client/context/userContext";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useLocalCart from "~/client/hooks/useLocalCart";
import { useMutation } from "~/client/hooks/useMutation";
import useResponseHandler from "~/client/hooks/useResponseHandler";
import { CURRENCY, getImageUrl, toFixed } from "~/common/constants";
import { getLocalizedName } from "~/common/localization/names";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";
import { PaginationOperators } from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import { addItemToCart } from "~/server/services/cart.service";
import { getProductById } from "~/server/services/product.service";
import { IAddToCartResponse, NewCartItem } from "~/server/types/common";
import {
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { validateCartItem } from "~/server/validations/cartValidations";
import { seo } from "~/utils/seo";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

export const Route = createFileRoute("/_storeLayout/product/$id")({
  component: RouteComponent,
  loader: async ({ params }) => {
    const productResponse = await fetchProductServerFn({
      data: { id: params.id },
    });
    return { productResponse };
  },
  head: () => ({
    meta: seo({
      title: "Product details | TanStack Commerce",
      description:
        "View product details, available sizes, pricing, and related products at TanStack Commerce.",
    }),
  }),
});

function RouteComponent() {
  const data = Route.useLoaderData();
  const productResponse = useResponseHandler(data.productResponse);
  const { product, randomProductsFromSameCategory } = productResponse;

  const [isOpen, setIsOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState<string | number>("1");
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [mainSwiper, setMainSwiper] = useState<null | SwiperType>(null);
  const [thumbsSwiper, setThumbsSwiper] = useState<null | SwiperType>(null);

  const { user } = useUserContext();
  const { setUserItems } = useUserCartContext();

  const { handleAddToLocalCart } = useLocalCart();
  const { showSuccessNotification } = useCommonNotifications();

  const openLightbox = (imgUrl: string) => {
    const index =
      product.imagesUrlsFromAPI.findIndex((url) => url === imgUrl) ?? 0;
    setIsOpen(true);
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setIsOpen(false);
  };

  const handleProperAddToCart = (
    loggedUserCb: () => any,
    guestUserCb: () => void,
  ) => {
    if (user) {
      loggedUserCb();
    } else {
      guestUserCb();
    }
    setQuantity(1);
    setSelectedSize("");
  };

  const { mutate: handleAddToCartMutation } = useMutation<
    { data: NewCartItem },
    IAddToCartResponse
  >({
    fn: (vars) => withThrowGuard(vars, handleAddToCartServerFn),
    onSuccess: async ({ data }) => {
      setUserItems(data.cart);
      showSuccessNotification(
        m["notifications.addedToCart"](),
        m["notifications.addedToCartMessage"](),
      );
    },
  });

  const handleAddToUserCart = ({ size, productId, quantity }: NewCartItem) => {
    handleAddToCartMutation({
      data: {
        productId,
        size,
        quantity,
      },
    });
  };

  return (
    <>
      <Grid mx={"xs"} my={"xl"}>
        <Grid.Col>
          <Title tt="capitalize" order={1}>
            {product.productName}
          </Title>
          <p>
            {m.category()}:{" "}
            {product.productCategory.slug ? (
              <Link
                className={"link"}
                to="/products"
                search={{
                  page: 1,
                  filter: [
                    {
                      filterKey:
                        STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG,
                      value: product.productCategory.slug,
                      operator: PaginationOperators.EQUALS,
                    },
                  ],
                }}
              >
                {getLocalizedName(product.productCategory.name, getLocale())}
              </Link>
            ) : (
              getLocalizedName(product.productCategory.name, getLocale())
            )}
          </p>
          <Badge radius={"sm"} color="pink" p={"sm"} fz={"h3"}>
            {toFixed(product.price)} {CURRENCY}
          </Badge>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
          <Stack gap="md">
            <Swiper
              loop
              autoHeight
              spaceBetween={10}
              navigation={true}
              className="mySwiper2"
              onSwiper={setMainSwiper}
              thumbs={{ swiper: thumbsSwiper }}
              modules={[FreeMode, Navigation, Thumbs]}
              style={
                {
                  "--swiper-navigation-color": "#fff",
                  "--swiper-pagination-color": "#fff",
                } as CSSProperties
              }
            >
              {product.imagesUrlsFromAPI.map((source) => (
                <SwiperSlide key={source}>
                  <div
                    style={{ cursor: "pointer" }}
                    onClick={() => openLightbox(source)}
                  >
                    <ImageMagnifier imageName={source} alt={source} />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
            <Swiper
              freeMode={true}
              slidesPerView={4}
              spaceBetween={10}
              className="mySwiper"
              onSwiper={setThumbsSwiper}
              watchSlidesProgress={true}
              modules={[FreeMode, Navigation, Thumbs]}
            >
              {product.imagesUrlsFromAPI.map((source) => (
                <SwiperSlide key={source}>
                  <Image src={getImageUrl(source)} alt={source} />
                </SwiperSlide>
              ))}
            </Swiper>

            {isOpen && (
              <Lightbox
                open={isOpen}
                index={lightboxIndex}
                close={closeLightbox}
                plugins={[Fullscreen, Zoom, Thumbnails]}
                slides={product.imagesUrlsFromAPI.map(
                  (source: string) =>
                    ({
                      src: getImageUrl(source),
                    }) as Slide,
                )}
              />
            )}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <div>{m.quantity()}</div>
            <Stack align="stretch" justify="center" gap="md">
              <NumberInput
                min={1}
                maw={80}
                value={quantity}
                allowNegative={false}
                clampBehavior="strict"
                onChange={(newValue) => setQuantity(newValue || 1)}
              />
              <div>
                {m.size()}: {selectedSize}
              </div>
              <Group>
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    type="button"
                    size="compact-md"
                    onClick={() => setSelectedSize(size)}
                    variant={selectedSize === size ? "outline" : "default"}
                  >
                    {size}
                  </Button>
                ))}
              </Group>
              <div>
                <Button
                  fullWidth
                  variant="gradient"
                  disabled={!selectedSize || Number(quantity) < 1}
                  onClick={() => {
                    if (selectedSize || Number(quantity) < 1) {
                      const newCartItem = {
                        size: selectedSize,
                        productId: product._id,
                        quantity: Number(quantity),
                      };
                      handleProperAddToCart(
                        () => handleAddToUserCart(newCartItem),
                        () => handleAddToLocalCart(newCartItem),
                      );
                    }
                  }}
                >
                  <Text tt="uppercase">{m.buy()}</Text>
                </Button>
              </div>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
      <Grid mx={"xs"} my={"xl"}>
        <Grid.Col span={{ base: 12 }}>
          <Title tt="uppercase" order={2}>
            {m.description()}
          </Title>
          <Divider className="border-highlight" mb={"md"} mt={"xs"} />
        </Grid.Col>
        <Grid.Col span={{ base: 12 }}>
          <div
            dangerouslySetInnerHTML={{
              __html: product.description ?? "",
            }}
          />
        </Grid.Col>
      </Grid>
      {!!randomProductsFromSameCategory?.length && (
        <Grid mx={"xs"} my={"xl"}>
          <Grid.Col span={{ base: 12 }}>
            <Title tt="uppercase" order={2}>
              {m.similarProducts()}
            </Title>
            <Divider className="border-highlight" mb={"md"} mt={"xs"} />
          </Grid.Col>
          <ProductsCarousel
            handleLinkClick={() => {
              mainSwiper?.slideTo(0);
              thumbsSwiper?.slideTo(0);
            }}
            products={randomProductsFromSameCategory ?? []}
          />
        </Grid>
      )}
    </>
  );
}

const fetchProductServerFn = createServerFn({
  method: "GET",
})
  .middleware([databaseMiddleware])
  .validator((data: MongoDbId) =>
    schemaValidationResponse<typeof data>(validateMongoDbId(data.id)),
  )
  .handler(async ({ data }) =>
    withErrorGuard(data, (validData) => getProductById(validData.id, true)),
  );

const handleAddToCartServerFn = createServerFn({
  method: "POST",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator((data: NewCartItem) =>
    schemaValidationResponse<typeof data>(validateCartItem(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data, (validData) =>
          addItemToCart(validData, context.userId!),
        ),
    );
  });
