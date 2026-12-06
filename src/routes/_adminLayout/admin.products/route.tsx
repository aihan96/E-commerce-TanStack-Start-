import {
  Box,
  Button,
  ComboboxItem,
  Flex,
  Grid,
  Group,
  Modal,
  Popover,
  Select,
  Table,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconCheck,
  IconDotsCircleHorizontal,
  IconEdit,
  IconId,
  IconTrash,
  IconXboxX,
} from "@tabler/icons-react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import FilterActionButton from "~/client/components/FilterActionButtons/FilterActionButtons";
import Pagination from "~/client/components/Pagination/Pagination";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import useProductsFiltering from "~/client/hooks/useProductsFiltering";
import {
  DEFAULT_PAGE_SIZE,
  getSortingOptionKey,
  sortingOptionsObj,
  toFixed,
} from "~/common/constants";
import { getLocalizedName } from "~/common/localization/names";
import { PaginationQuery } from "~/common/types/common";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import {
  deleteProduct,
  getPaginatedAdminProducts,
} from "~/server/services/product.service";
import {
  IPaginatedProductsResponse,
  IProductDeleteResponse,
} from "~/server/types/common";
import extractQuery from "~/common/pagination/extractQuery";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { adminQueryValidationSchema } from "~/server/validations/adminQueryValidationSchema";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

const SORTING_SELECT_DATA: ComboboxItem[] = [
  { value: "latest", label: m.latest() },
  { value: "oldest", label: m.oldest() },
  { value: "cheapest", label: m.cheapest() },
  { value: "expensive", label: m.expensive() },
];

export const Route = createFileRoute("/_adminLayout/admin/products")({
  component: RouteComponent,
  validateSearch: adminQueryValidationSchema,
});

function RouteComponent() {
  const navigate = useNavigate({ from: Route.fullPath });
  const { page, size, sort, filter } = Route.useSearch();
  const [productsResponse, setProductsResponse] =
    useState<IPaginatedProductsResponse>({
      products: [],
      totalPages: 0,
      size: 0,
      page: 0,
    });
  const [opened, { close, open }] = useDisclosure(false);
  const [selectedProductId, setSelectedProductId] = useState<null | string>(
    null,
  );
  const { showSuccessNotification } = useCommonNotifications();

  const {
    isAllValuesEmpty,
    searchFilterValues,
    disabledStatusApplyFilter,
    validateProductId,
    validateProductName,
    getQueryFilterParams,
    handleFilterSearchChange,
  } = useProductsFiltering({
    productsResponse,
  });

  const handleModalClose = () => {
    close();
    setSelectedProductId(null);
  };

  const handleDeleteModal = (id: string) => {
    setSelectedProductId(id);
    open();
  };

  const { mutate: getProductsDataMutation } = useMutation<
    { data: PaginationQuery },
    IPaginatedProductsResponse
  >({
    fn: () => withThrowGuard(undefined, getLatestProductsServerFn),
    onSuccess: async ({ data }) => setProductsResponse(data),
  });

  const { mutate: deleteProductMutation } = useMutation<
    { data: string },
    IProductDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, deleteProductServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      await getProductsDataHandle();
    },
  });

  const getProductsDataHandle = async () => {
    await getProductsDataMutation();
  };

  const handleProductDelete = async () => {
    await deleteProductMutation({ data: selectedProductId! });
    handleModalClose();
  };

  const resetFiltersAndSorting = useCallback(() => {
    navigate({
      search: (prev: object) => ({
        ...prev,
        page: 1,
        size: DEFAULT_PAGE_SIZE,
        sort: sortingOptionsObj.latest,
        filter: [],
      }),
    });
  }, []);

  useEffect(() => {
    // if the page is greater than 1 and the productsResponse is empty, reset the page to 1 and size to default
    if (productsResponse.products.length === 0 && page > 1) {
      resetFiltersAndSorting();
      return;
    }
    getProductsDataHandle();
  }, [page, size, sort, filter]);

  const ths = useMemo(
    () => (
      <Table.Tr>
        <Table.Th>{m.id()}</Table.Th>
        <Table.Th>{m.inStock()}</Table.Th>
        <Table.Th>{m.name()}</Table.Th>
        <Table.Th>{m.category()}</Table.Th>
        <Table.Th>{m.subcategory()}</Table.Th>
        <Table.Th>{m.price()}</Table.Th>
        <Table.Th>{m.sizes()}</Table.Th>
        <Table.Th></Table.Th>
        <Table.Th></Table.Th>
      </Table.Tr>
    ),
    [],
  );

  const rows = useMemo(
    () =>
      productsResponse.products.map((product) => (
        <Table.Tr key={product._id}>
          <Table.Td>
            <Text visibleFrom="md">{product._id}</Text>
            <Box hiddenFrom="md">
              <Popover position="bottom" withArrow shadow="md">
                <Popover.Target>
                  <UnstyledButton size="xs" p={0} style={{ display: "flex" }}>
                    <IconId />
                  </UnstyledButton>
                </Popover.Target>
                <Popover.Dropdown>
                  <Text size="xs">{product._id}</Text>
                </Popover.Dropdown>
              </Popover>
            </Box>
          </Table.Td>
          <Table.Td>
            <Flex align="center">
              {product.inStock ? (
                <IconCheck stroke={2} color="green" />
              ) : (
                <IconXboxX stroke={2} color="red" />
              )}
            </Flex>
          </Table.Td>
          <Table.Td>{product.productName}</Table.Td>
          <Table.Td>
            {getLocalizedName(product.productCategory.name, getLocale())}
          </Table.Td>
          <Table.Td>
            {getLocalizedName(product.productSubcategory.name, getLocale())}
          </Table.Td>
          <Table.Td>{toFixed(product.price)}</Table.Td>
          <Table.Td>
            <Text visibleFrom="md">{product.sizes.join(", ")}</Text>
            <Box hiddenFrom="md">
              <Popover position="bottom" withArrow shadow="md">
                <Popover.Target>
                  <UnstyledButton size="xs" p={0} style={{ display: "flex" }}>
                    <IconDotsCircleHorizontal />
                  </UnstyledButton>
                </Popover.Target>
                <Popover.Dropdown>
                  <Text size="xs">{product.sizes.join(", ")}</Text>
                </Popover.Dropdown>
              </Popover>
            </Box>
          </Table.Td>
          <Table.Td width={"5%"}>
            <Button
              p={"xs"}
              type="button"
              variant={"light"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              renderRoot={(props) => (
                <Link
                  to={`/admin/product/update/$productId`}
                  params={{ productId: product._id }}
                  {...props}
                >
                  <IconEdit />
                </Link>
              )}
            />
          </Table.Td>
          <Table.Td width={"5%"}>
            <Button
              px={"xs"}
              color="red"
              variant="light"
              type="button"
              onClick={() => handleDeleteModal(product._id!)}
            >
              <IconTrash />
            </Button>
          </Table.Td>
        </Table.Tr>
      )),
    [productsResponse],
  );

  return (
    <>
      <Group justify="space-between">
        <h1>{m.products()}</h1>
        <Button
          type="button"
          onClick={() => navigate({ to: "/admin/product/create" })}
        >
          {m.addNewProduct()}
        </Button>
      </Group>
      <Grid mb={"lg"}>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 6, lg: "content" }}>
          <Select
            data={SORTING_SELECT_DATA}
            value={getSortingOptionKey(sort)}
            onChange={(value) => {
              if (!value) return;
              const sortOption =
                sortingOptionsObj[value as keyof typeof sortingOptionsObj];
              navigate({
                search: (prev: object) => ({
                  ...prev,
                  sort: sortOption,
                }),
              });
            }}
            placeholder={m.sort()}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 6, lg: 3 }}>
          <TextInput
            placeholder={m.searchByProductName()}
            value={searchFilterValues.searchByProductName.value}
            onChange={(e) =>
              handleFilterSearchChange(
                e,
                "searchByProductName",
                validateProductName,
              )
            }
            error={
              !searchFilterValues.searchByProductName.valid &&
              searchFilterValues.searchByProductName.touched &&
              m["validationErrors.productNameNotValid"]()
            }
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 6, lg: 3 }}>
          <TextInput
            placeholder={m.searchByProductId()}
            value={searchFilterValues.searchByProductId.value}
            onChange={(e) =>
              handleFilterSearchChange(
                e,
                "searchByProductId",
                validateProductId,
              )
            }
            error={
              !searchFilterValues.searchByProductId.valid &&
              searchFilterValues.searchByProductId.touched &&
              m["validationErrors.productIdNotValid"]()
            }
          />
        </Grid.Col>
        <Grid.Col
          span={{
            base: 12,
            xs: 12,
            sm: 6,
            md: "content",
            lg: "content",
          }}
        >
          <FilterActionButton
            filter={filter}
            dataResponse={productsResponse.products}
            disableApplyFilter={
              isAllValuesEmpty ||
              disabledStatusApplyFilter ||
              (!productsResponse.products.length && !filter?.length)
            }
            resetFiltersAndSorting={resetFiltersAndSorting}
            handleSearch={() =>
              navigate({
                search: (prev: object) => {
                  return {
                    ...prev,
                    sort: sortingOptionsObj[getSortingOptionKey(sort)],
                    filter: getQueryFilterParams(),
                  };
                },
              })
            }
          />
        </Grid.Col>
      </Grid>
      {!!productsResponse.products.length ? (
        <>
          <Table.ScrollContainer minWidth={700}>
            <Table highlightOnHover withTableBorder>
              <Table.Thead>{ths}</Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Table.ScrollContainer>
          <Pagination
            page={page - 1}
            totalPages={productsResponse.totalPages}
          />
        </>
      ) : (
        <EmptyState />
      )}

      <Modal
        opened={opened}
        onClose={handleModalClose}
        size="auto"
        title={m.areYouSureThatYouWantToDelete()}
      >
        <Text>{m.productWillBeDeleted()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleModalClose}>
            {m.close()}
          </Button>
          <Button color="red" type="button" onClick={handleProductDelete}>
            {m.delete()}
          </Button>
        </Group>
      </Modal>
    </>
  );
}

const getLatestProductsServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, () => {
          const request = getRequest();
          return getPaginatedAdminProducts(
            extractQuery(request.headers.get("referer")!),
          );
        }),
    );
  });

const deleteProductServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () => withErrorGuard(data, (validData) => deleteProduct(validData.id)),
    ),
  );
