import {
  ComboboxItem,
  Grid,
  Select,
  TextInput,
} from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import FilterActionButton from "~/client/components/FilterActionButtons/FilterActionButtons";
import OrdersTable from "~/client/components/OrdersTable/OrdersTable";
import Pagination from "~/client/components/Pagination/Pagination";
import useOrdersFiltering, {
  INITIAL_FILTER_VALUES,
} from "~/client/hooks/useOrdersFiltering";
import usePaginatedOrders from "~/client/hooks/usePaginatedOrders";
import usePhoneInput from "~/client/hooks/usePhoneInput";
import {
  DEFAULT_PAGE_SIZE,
  getSortingOptionKey,
  sortingOptionsObj,
} from "~/common/constants";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from "~/common/types/common";
import { m } from "~/paraglide/messages";
import { adminQueryValidationSchema } from "~/server/validations/adminQueryValidationSchema";

const SORTING_SELECT_DATA: ComboboxItem[] = [
  { value: "latest", label: m.latest() },
  { value: "oldest", label: m.oldest() },
];

const FILTER_STATUS_SELECT_DATA: ComboboxItem[] = [
  {
    value: ORDER_STATUSES.awaiting_delivery_price,
    label: m["orderStatuses.awaiting_delivery_price"](),
  },
  { value: ORDER_STATUSES.pending, label: m["orderStatuses.pending"]() },
  { value: ORDER_STATUSES.confirmed, label: m["orderStatuses.confirmed"]() },
  { value: ORDER_STATUSES.processing, label: m["orderStatuses.processing"]() },
  { value: ORDER_STATUSES.shipped, label: m["orderStatuses.shipped"]() },
  { value: ORDER_STATUSES.delivered, label: m["orderStatuses.delivered"]() },
  { value: ORDER_STATUSES.cancelled, label: m["orderStatuses.cancelled"]() },
  { value: ORDER_STATUSES.refunded, label: m["orderStatuses.refunded"]() },
];

const FILTER_PAYMENT_STATUS_SELECT_DATA: ComboboxItem[] = [
  { value: PAYMENT_STATUSES.unpaid, label: m["paymentStatuses.unpaid"]() },
  { value: PAYMENT_STATUSES.pending, label: m["paymentStatuses.pending"]() },
  { value: PAYMENT_STATUSES.paid, label: m["paymentStatuses.paid"]() },
  { value: PAYMENT_STATUSES.failed, label: m["paymentStatuses.failed"]() },
  { value: PAYMENT_STATUSES.refunded, label: m["paymentStatuses.refunded"]() },
];

export const Route = createFileRoute("/_adminLayout/admin/orders")({
  ssr: false,
  component: RouteComponent,
  validateSearch: adminQueryValidationSchema,
});

function RouteComponent() {
  const navigate = useNavigate({ from: Route.fullPath });
  const { page, size, sort, filter } = Route.useSearch();
  const { ordersResponse } = usePaginatedOrders({
    isAdmin: true,
    query: { page, size, sort, filter },
  });

  const { selectedCountryCode, renderPhoneInput } = usePhoneInput({
    hideLabel: true,
    useCachedCountryCode: true,
    renderTextInput: () => (
      <TextInput
        w={"100%"}
        placeholder={m.yourPhoneNumber()}
        value={searchFilterValues.searchByCustomerPhone.value}
        onChange={(e) =>
          handleFilterSearchChange(
            e,
            "searchByCustomerPhone",
            validateCustomerPhone,
          )
        }
        error={
          searchFilterValues.searchByCustomerPhone.touched &&
          !searchFilterValues.searchByCustomerPhone.valid &&
          m["validationErrors.notValid"]()
        }
      />
    ),
  });

  const {
    isAllValuesEmpty,
    searchFilterValues,
    disabledStatusApplyFilter,
    validateOrderCode,
    validateOrderStatus,
    getQueryFilterParams,
    validatePaymentStatus,
    handleFilterSelectChange,
    handleFilterSearchChange,
    validateCustomerPhone,
  } = useOrdersFiltering({
    ordersResponse,
    countryCode: selectedCountryCode,
  });

  const resetFiltersAndSorting = useCallback(() => {
    navigate({
      search: (prev: object) => ({
        ...prev,
        page: 1,
        size: DEFAULT_PAGE_SIZE,
        sort: sortingOptionsObj.latest,
        filter: INITIAL_FILTER_VALUES,
      }),
    });
  }, []);

  return (
    <>
      <h1>{m.orders()}</h1>
      <Grid mb={"lg"}>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 4, lg: 2 }}>
          <Select
            data={SORTING_SELECT_DATA}
            value={getSortingOptionKey(sort)}
            placeholder={m.sort()}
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
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 4, lg: 2 }}>
          <Select
            data={FILTER_STATUS_SELECT_DATA}
            value={searchFilterValues.searchByOrderStatus.value}
            placeholder={m.status()}
            onChange={(value) => {
              if (!value) return;
              handleFilterSelectChange(
                value,
                "searchByOrderStatus",
                validateOrderStatus,
              );
            }}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 4, lg: 2 }}>
          <Select
            data={FILTER_PAYMENT_STATUS_SELECT_DATA}
            value={searchFilterValues.searchByPaymentStatus.value}
            placeholder={m.paymentStatus()}
            onChange={(value) => {
              if (!value) return;
              handleFilterSelectChange(
                value,
                "searchByPaymentStatus",
                validatePaymentStatus,
              );
            }}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 4, lg: 3 }}>
          {renderPhoneInput()}
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 12, sm: 6, md: 4, lg: 3 }}>
          <TextInput
            w={"100%"}
            placeholder={m.id()}
            value={searchFilterValues.searchByOrderCode.value}
            onChange={(e) =>
              handleFilterSearchChange(
                e,
                "searchByOrderCode",
                validateOrderCode,
              )
            }
            error={
              searchFilterValues.searchByOrderCode.touched &&
              !searchFilterValues.searchByOrderCode.valid &&
              m["validationErrors.notValid"]()
            }
          />
        </Grid.Col>
        <Grid.Col
          span={{
            base: 12,
            xs: 12,
            sm: 6,
            md: 4,
            lg: 12,
          }}
        >
          <FilterActionButton
            filter={filter}
            dataResponse={ordersResponse.orders}
            disableApplyFilter={
              isAllValuesEmpty ||
              disabledStatusApplyFilter ||
              (!ordersResponse.orders.length && !filter?.length)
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
      {!!ordersResponse.orders.length ? (
        <>
          <OrdersTable orders={ordersResponse.orders} />
          <Pagination page={page - 1} totalPages={ordersResponse.totalPages} />
        </>
      ) : (
        <EmptyState />
      )}
    </>
  );
}
