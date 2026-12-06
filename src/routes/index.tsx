import { Divider, Grid, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import CategoryItem from "~/client/components/CategoryItem/CategoryItem";
import DeliveryOptions from "~/client/components/DeliveryOptions/DeliveryOptions";
import LatestProducts from "~/client/components/LatestProducts/LatestProducts";
import ProductsCarousel from "~/client/components/ProductsCarousel/ProductsCarousel";
import Spinner from "~/client/components/Spinner/Spinner";
import useResponseHandler from "~/client/hooks/useResponseHandler";
import StoreLayout from "~/client/layouts/storeLayout/StoreLayout";
import { PaginationOperators } from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { getAllCategories } from "~/server/services/category.service";
import { getPaginatedStorefrontProducts } from "~/server/services/product.service";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/")({
  component: () => (
    <StoreLayout>
      <RouteComponent />
    </StoreLayout>
  ),
  pendingComponent: () => <Spinner />,
  loader: async () => {
    const [categories, featuredProducts] = await Promise.all([
      getCategoriesServerFn(),
      getFeaturedProductsServerFn(),
    ]);
    return { categories, featuredProducts };
  },
  head: () => ({
    meta: seo({
      title: "TanStack Commerce | Home",
      description:
        "Discover featured products, browse categories, and shop the latest arrivals at TanStack Commerce.",
    }),
  }),
});

function RouteComponent() {
  const data = Route.useLoaderData();
  const { categories } = useResponseHandler(data.categories);
  const { products: featuredProducts } = useResponseHandler(
    data.featuredProducts,
  );
  return (
    <>
      <LatestProducts />
      <DeliveryOptions />

      {categories.length!! && (
        <Grid mx={"xs"} my={"xl"} align="stretch">
          <Grid.Col span={{ base: 12 }}>
            <Title tt="uppercase" order={2}>
              {m.categories()}
            </Title>
            <Divider className="border-highlight" mb={"md"} mt={"xs"} />
          </Grid.Col>
          {categories.map((category) => (
            <CategoryItem key={crypto.randomUUID()} category={category} />
          ))}
        </Grid>
      )}

      {!!featuredProducts.length && (
        <Grid mx={"xs"} my={"xl"}>
          <Grid.Col span={{ base: 12 }}>
            <Title tt="uppercase" order={2}>
              {m.featuredProducts()}
            </Title>
            <Divider className="border-highlight" mb={"md"} mt={"xs"} />
          </Grid.Col>
          <ProductsCarousel products={featuredProducts} />
        </Grid>
      )}
    </>
  );
}

export const getCategoriesServerFn = createServerFn({
  method: "GET",
})
  .middleware([databaseMiddleware])
  .handler(async () => await getAllCategories(true));

export const getFeaturedProductsServerFn = createServerFn({
  method: "GET",
})
  .middleware([databaseMiddleware])
  .handler(
    async () =>
      await getPaginatedStorefrontProducts({
        size: 12,
        sort: [{ sortKey: "createdAt", order: "desc" }],
        filter: [
          {
            filterKey: "inStock",
            value: true,
            operator: PaginationOperators.EQUALS,
          },
        ],
      }),
  );
