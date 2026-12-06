import { useDebouncedValue } from "@mantine/hooks";
import { CountryCode } from "libphonenumber-js";
import { useCallback, useEffect, useState } from "react";
import { getFilterValues } from "~/common/constants";
import { ORDER_FILTER_KEYS } from "~/common/filters/orderFilterKeys";
import { isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex } from "~/common/regex/regex";
import {
  ORDER_STATUSES,
  PaginationFilter,
  PaginationOperators,
  PAYMENT_STATUSES,
  RegexOptions,
} from "~/common/types/common";
import { IPaginatedOrdersResponse } from "~/server/types/common";
import useCommonFilteringUtils from "./useCommonFilteringUtils";
const { isValidPhoneNumber, parsePhoneNumberFromString } =
  await import("libphonenumber-js");

export const INITIAL_FILTER_VALUES = [
  {
    filterKey: ORDER_FILTER_KEYS.ORDER_STATUS,
    value: ORDER_STATUSES.awaiting_delivery_price,
    operator: PaginationOperators.EQUALS,
  },
  {
    filterKey: ORDER_FILTER_KEYS.PAYMENT_STATUS,
    value: PAYMENT_STATUSES.unpaid,
    operator: PaginationOperators.EQUALS,
  },
];

export default function useOrdersFiltering({
  ordersResponse,
  countryCode,
}: {
  ordersResponse: IPaginatedOrdersResponse;
  countryCode: CountryCode;
}) {
  const [searchFilterValues, setSearchFilterValues] = useState({
    searchByPaymentStatus: {
      filterKey: ORDER_FILTER_KEYS.PAYMENT_STATUS,
      operator: PaginationOperators.EQUALS,
      value: "",
      touched: false,
      valid: false,
    },
    searchByOrderStatus: {
      filterKey: ORDER_FILTER_KEYS.ORDER_STATUS,
      operator: PaginationOperators.EQUALS,
      value: "",
      touched: false,
      valid: false,
    },
    searchByOrderCode: {
      filterKey: ORDER_FILTER_KEYS.ORDER_CODE,
      operator: PaginationOperators.EQUALS,
      value: "",
      touched: false,
      valid: false,
    },
    searchByCustomerPhone: {
      filterKey: ORDER_FILTER_KEYS.CUSTOMER_PHONE,
      operator: PaginationOperators.EQUALS,
      value: "",
      touched: false,
      valid: false,
    },
  });

  const [debouncedPaymentStatus] = useDebouncedValue(
    searchFilterValues.searchByPaymentStatus.value,
    300,
  );
  const [debouncedOrderStatus] = useDebouncedValue(
    searchFilterValues.searchByOrderStatus.value,
    300,
  );
  const [debouncedOrderCode] = useDebouncedValue(
    searchFilterValues.searchByOrderCode.value,
    300,
  );
  const [debouncedCustomerPhone] = useDebouncedValue(
    searchFilterValues.searchByCustomerPhone.value,
    300,
  );

  const {
    isAllValuesEmpty,
    disabledStatusApplyFilter,
    handleFilterSelectChange,
    handleFilterSearchChange,
  } = useCommonFilteringUtils({
    filterValues: searchFilterValues,
    setFilterValues: setSearchFilterValues,
  });

  const getQueryFilterParams = useCallback(() => {
    const filters: PaginationFilter[] = [];
    const paymentStatusValue = debouncedPaymentStatus.trim();
    const orderStatusValue = debouncedOrderStatus.trim();
    const orderIdValue = debouncedOrderCode.trim();
    const customerPhoneValue = debouncedCustomerPhone.trim();

    if (paymentStatusValue) {
      filters.push({
        filterKey: ORDER_FILTER_KEYS.PAYMENT_STATUS,
        operator: PaginationOperators.EQUALS,
        value: paymentStatusValue,
      });
    }

    if (orderStatusValue) {
      filters.push({
        filterKey: ORDER_FILTER_KEYS.ORDER_STATUS,
        operator: PaginationOperators.EQUALS,
        value: orderStatusValue,
      });
    }

    if (orderIdValue) {
      filters.push({
        filterKey: ORDER_FILTER_KEYS.ORDER_CODE,
        operator: PaginationOperators.REGEX,
        value: orderIdValue,
        options: RegexOptions.I,
      });
    }

    if (customerPhoneValue) {
      const parsed = parsePhoneNumberFromString(
        customerPhoneValue,
        countryCode,
      );
      if (parsed && isValidPhoneNumber(parsed.number)) {
        filters.push({
          filterKey: ORDER_FILTER_KEYS.CUSTOMER_PHONE,
          operator: PaginationOperators.EQUALS,
          value: parsed.number, // normalized E.164
          // options: RegexOptions.I,
        });
      }
    }

    return filters;
  }, [
    debouncedOrderCode,
    debouncedOrderStatus,
    debouncedPaymentStatus,
    debouncedCustomerPhone,
  ]);

  const validatePaymentStatus = useCallback((value: string) => {
    if (!value) return true;
    return isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex.test(value);
  }, []);
  const validateOrderStatus = useCallback((value: string) => {
    if (!value) return true;
    return isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex.test(value);
  }, []);
  const validateOrderCode = useCallback((value: string) => {
    if (!value) return true;
    return isAlphaNumWithUnicodesWithSpaceDashUnderscoreRegex.test(value);
  }, []);
  const validateCustomerPhone = useCallback((value: string) => {
    if (!value) return true;
    const parsed = parsePhoneNumberFromString(value, countryCode);
    return !!(parsed && isValidPhoneNumber(parsed.number));
  }, []);

  useEffect(() => {
    const {
      paymentStatus = { value: "" },
      status = { value: "" },
      orderCode = { value: "" },
      customerPhone = { value: "" },
    } = getFilterValues({
      valueKeys: Object.values(ORDER_FILTER_KEYS),
    });

    setSearchFilterValues((prev) => ({
      ...prev,
      searchByPaymentStatus: {
        ...prev.searchByPaymentStatus,
        value: paymentStatus.value,
        touched: true,
        valid: validatePaymentStatus(paymentStatus.value),
      },
      searchByOrderStatus: {
        ...prev.searchByOrderStatus,
        value: status.value,
        touched: true,
        valid: validateOrderStatus(status.value),
      },
      searchByOrderCode: {
        ...prev.searchByOrderCode,
        value: orderCode.value,
        touched: true,
        valid: validateOrderCode(orderCode.value),
      },
      searchByCustomerPhone: {
        ...prev.searchByCustomerPhone,
        value: customerPhone.value,
        touched: true,
        valid: validateCustomerPhone(customerPhone.value),
      },
    }));
  }, [
    ordersResponse,
    validateOrderCode,
    validateOrderStatus,
    validatePaymentStatus,
    validateCustomerPhone,
  ]);

  return {
    isAllValuesEmpty,
    searchFilterValues,
    disabledStatusApplyFilter,
    validateOrderCode,
    validateOrderStatus,
    getQueryFilterParams,
    validatePaymentStatus,
    validateCustomerPhone,
    handleFilterSearchChange,
    handleFilterSelectChange,
  };
}
