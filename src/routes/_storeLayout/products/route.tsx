import {
  ActionIcon,
  Card,
  Grid,
  Image,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useCallback, useEffect, useRef, useState } from "react";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import Pagination from "~/client/components/Pagination/Pagination";
import { useLoadingContext } from "~/client/context/loadingContext";
import useResponseHandler from "~/client/hooks/useResponseHandler";
import {
  CURRENCY,
  DEFAULT_PAGE_SIZE,
  filterQueryStringFilterFromObject,
  getSortingOptionKey,
  getImageUrl,
  sortingOptionsObj,
  toFixed,
} from "~/common/constants";
import { getLocalizedName } from "~/common/localization/names";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";
import {
  PaginationFilter,
  PaginationOperators,
  PaginationQuery,
  RegexOptions,
  SortingCriteria,
  SortOptionKey,
} from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import { getAllCategories } from "~/server/services/category.service";
import { getPaginatedStorefrontProducts } from "~/server/services/product.service";
import { adminQueryValidationSchema } from "~/server/validations/adminQueryValidationSchema";
import { seo } from "~/utils/seo";
import CategoryPlaceholder from "/images/placeholder-category.jpg";

type ProductSearch = Omit<PaginationQuery, "sort"> & {
  sort?: SortingCriteria;
};

const VALID_FILTER_KEYS = {
  [STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG]:
    STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG,
  [STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG]:
    STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG,
  [STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME]:
    STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
};

const SORTING_SELECT_DATA: { value: SortOptionKey; label: string }[] = [
  { value: "latest", label: m.latest() },
  { value: "oldest", label: m.oldest() },
  { value: "cheapest", label: m.cheapest() },
  { value: "expensive", label: m.expensive() },
];

export const Route = createFileRoute("/_storeLayout/products")({
  component: RouteComponent,
  validateSearch: adminQueryValidationSchema,
  loaderDeps: ({ search }) => {
    return {
      page: search.page ?? 1,
      sortKey: getSortingOptionKey(search.sort),
      filter: filterQueryStringFilterFromObject(
        search.filter ?? [],
        VALID_FILTER_KEYS,
      ),
    };
  },
  loader: async ({ cause, deps: { page, sortKey, filter } }) => {
    const [categories, products] = await Promise.all([
      cause === "stay" ? undefined : getCategoriesServerFn(),
      getProductsServerFn({
        data: { page, sort: sortingOptionsObj[sortKey], filter },
      }),
    ]);
    return { categories, products };
  },
  head: () => ({
    meta: seo({
      title: "Products | TanStack Commerce",
      description:
        "Browse and filter the TanStack Commerce product catalog by category, price, and newest arrivals.",
    }),
  }),
});

function RouteComponent() {
  const navigate = useNavigate({ from: Route.fullPath });
  const {
    filter = [],
    page = 1,
    sort,
  }: ProductSearch = Route.useSearch();
  const sortingSelectValue = getSortingOptionKey(sort);
  const categorySlug = filter.find(
    (f) => f.filterKey === "categorySlug",
  )?.value;
  const subcategorySlug = filter.find(
    (f) => f.filterKey === STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG,
  )?.value;
  const searchTerm = String(
    filter.find(
      (f) => f.filterKey === STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
    )?.value ?? "",
  );
  const [searchInput, setSearchInput] = useState(searchTerm);
  const [debouncedSearchInput] = useDebouncedValue(searchInput, 300);
  const previousSearchTerm = useRef(searchTerm);
  const navigationId = useRef(0);
  const { setLoading } = useLoadingContext();
  const { categories: loadedCategoriesResponse, products: productsResponse } =
    Route.useLoaderData();

  const navigateWithLoading = useCallback(
    (runNavigation: () => Promise<unknown>) => {
      const currentNavigationId = ++navigationId.current;
      setLoading(true);

      const clearLoading = () => {
        if (currentNavigationId === navigationId.current) setLoading(false);
      };

      void runNavigation().then(clearLoading, clearLoading);
    },
    [setLoading],
  );

  const [categoriesResponse] = useState(() => {
    if (!loadedCategoriesResponse) {
      throw new Error(
        "Categories were not loaded when entering the products route.",
      );
    }

    return loadedCategoriesResponse;
  });

  useEffect(() => {
    if (searchTerm !== previousSearchTerm.current) {
      previousSearchTerm.current = searchTerm;
      setSearchInput(searchTerm);
      return;
    }

    const nextSearchTerm = debouncedSearchInput.trim();
    if (nextSearchTerm === searchTerm) return;

    const filters = filter.filter(
      (item) => item.filterKey !== STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
    );
    navigateWithLoading(() =>
      navigate({
        search: (previous: object) => ({
          ...previous,
          page: 1,
          filter: nextSearchTerm
            ? [
                ...filters,
                {
                  filterKey: STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
                  value: nextSearchTerm,
                  operator: PaginationOperators.REGEX,
                  options: RegexOptions.I,
                },
              ]
            : filters,
        }),
      }),
    );
  }, [debouncedSearchInput, filter, navigate, navigateWithLoading, searchTerm]);

  const { categories } = useResponseHandler(categoriesResponse);
  const { products, totalPages } = useResponseHandler(productsResponse);

  const categoryOptions = categories
    .filter((category) => category.isActive)
    .map((category) => ({
      value: category.slug,
      label: getLocalizedName(category.name, getLocale()),
    }));
  const selectedCategory = categoryOptions.find(
    (category) => category.value === categorySlug,
  );

  const selectedCategoryData = categories.find(
    (category) => category.isActive && category.slug === categorySlug,
  );
  const subcategoryOptions = (selectedCategoryData?.subcategories ?? []).map(
    (subcategory) => ({
      value: subcategory.slug,
      label: getLocalizedName(subcategory.name, getLocale()),
    }),
  );

  return (
    <Grid mx="xs" my="xl">
      <Grid.Col span={{ base: 12, md: 3 }}>
        <Stack>
          <Title order={2}>{m.products()}</Title>
          <Grid gap="xs">
            <Grid.Col span={12}>
              <TextInput
                type="search"
                aria-label={m.searchProducts()}
                placeholder={m.searchProducts()}
                value={searchInput}
                onChange={(event) => setSearchInput(event.currentTarget.value)}
                leftSection={<IconSearch size={16} />}
                rightSection={
                  searchInput ? (
                    <ActionIcon
                      variant="subtle"
                      aria-label={m.clearSearch()}
                      onClick={() => setSearchInput("")}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  ) : null
                }
                rightSectionPointerEvents="all"
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, md: 12 }}>
              <Select
                label={m.sort()}
                placeholder={m.sort()}
                data={SORTING_SELECT_DATA}
                value={sortingSelectValue}
                onChange={(value) => {
                  const option = SORTING_SELECT_DATA.find(
                    (item) => item.value === value,
                  );
                  if (!option) return;

                  navigateWithLoading(() =>
                    navigate({
                      search: (prev: object) => ({
                        ...prev,
                        page: 1,
                        sort: sortingOptionsObj[option.value],
                      }),
                    }),
                  );
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, md: 12 }}>
              <Select
                label={m.category()}
                placeholder={m.category()}
                data={categoryOptions}
                value={selectedCategory?.value ?? null}
                onChange={(value) => {
                  if (!value) return;
                  navigateWithLoading(() =>
                    navigate({
                      search: (previous: object) => ({
                        ...previous,
                        page: 1,
                        filter: [
                          {
                            filterKey:
                              STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG,
                            value: value ?? undefined,
                            operator: PaginationOperators.EQUALS,
                          },
                        ],
                      }),
                    }),
                  );
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, md: 12 }}>
              <Select
                label={m.subcategory()}
                placeholder={m.subcategory()}
                data={subcategoryOptions}
                disabled={!selectedCategory || subcategoryOptions.length === 0}
                value={subcategorySlug ?? null}
                onChange={(value) => {
                  if (!value) return;

                  navigateWithLoading(() =>
                    navigate({
                      search: (previous: object) => {
                        const filters = filter.filter(
                          (item) =>
                            item.filterKey !==
                            STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG,
                        );

                        return {
                          ...previous,
                          page: 1,
                          filter: value
                            ? [
                                ...filters,
                                {
                                  filterKey:
                                    STOREFRONT_PRODUCT_FILTER_KEYS.SUBCATEGORY_SLUG,
                                  value,
                                  operator: PaginationOperators.EQUALS,
                                },
                              ]
                            : filters,
                        };
                      },
                    }),
                  );
                }}
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Grid.Col>

      <Grid.Col span={{ base: 12, md: 9 }}>
        <Stack>
          {products.length > 0 ? (
            <>
              <Grid>
                {products.map((product) => {
                  const image =
                    product.thumbnail || product.imagesUrlsFromAPI[0];

                  return (
                    <Grid.Col
                      key={product._id}
                      span={{ base: 12, xs: 6, lg: 4 }}
                    >
                      <Link
                        to="/product/$id"
                        params={{ id: product._id }}
                        style={{ color: "inherit", textDecoration: "none" }}
                      >
                        <Card
                          shadow="sm"
                          p={{ base: "xs", sm: "md" }}
                          radius="md"
                          withBorder
                        >
                          <Card.Section>
                            <Image
                              src={
                                image
                                  ? getImageUrl(image)
                                  : CategoryPlaceholder
                              }
                              alt={product.productName}
                              h={{ base: 140, xs: 180, md: 240 }}
                              fit="cover"
                            />
                          </Card.Section>
                          <Text mt="md" fw={500} lineClamp={2}>
                            {product.productName}
                          </Text>
                          <Text mt="xs" c="dimmed">
                            {toFixed(product.price)} {CURRENCY}
                          </Text>
                        </Card>
                      </Link>
                    </Grid.Col>
                  );
                })}
              </Grid>
              <Pagination
                page={page - 1}
                totalPages={totalPages}
                onPageChange={(nextPage) =>
                  navigateWithLoading(() =>
                    navigate({
                      search: (previous: object) => ({
                        ...previous,
                        page: nextPage,
                      }),
                    }),
                  )
                }
              />
            </>
          ) : (
            <EmptyState />
          )}
        </Stack>
      </Grid.Col>
    </Grid>
  );
}

const getCategoriesServerFn = createServerFn({ method: "GET" })
  .middleware([databaseMiddleware])
  .handler(async () => getAllCategories());

const getProductsServerFn = createServerFn({ method: "GET" })
  .middleware([databaseMiddleware])
  .validator(
    (data: {
      page: number;
      sort: SortingCriteria;
      filter: PaginationFilter[];
    }) => data,
  )
  .handler(async ({ data }) =>
    getPaginatedStorefrontProducts({
      page: data.page,
      size: DEFAULT_PAGE_SIZE,
      sort: [data.sort],
      filter: data.filter,
    }),
  );
