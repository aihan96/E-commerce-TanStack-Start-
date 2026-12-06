import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useEffect, useState } from "react";
import { ADMIN_PRODUCT_FILTER_KEYS } from "~/common/filters/adminProductFilterKeys";
import { getFilterValues } from "~/common/constants";
import { mongoDocumentIdRegex } from "~/common/regex/regex";
import {
  PaginationFilter,
  PaginationOperators,
  RegexOptions,
} from "~/common/types/common";
import { IPaginatedProductsResponse } from "~/server/types/common";
import { isAlphaNumWithUnicodesWithSpaceDashWithEmptyString } from "../validationRules/common";
import useCommonFilteringUtils from "./useCommonFilteringUtils";

export default function useProductsFiltering({
  productsResponse,
}: {
  productsResponse: IPaginatedProductsResponse;
}) {
  const [searchFilterValues, setSearchFilterValues] = useState({
    searchByProductName: {
      filterKey: ADMIN_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
      operator: PaginationOperators.REGEX,
      value: "",
      options: RegexOptions.I,
      touched: false,
      valid: false,
    },
    searchByProductId: {
      filterKey: ADMIN_PRODUCT_FILTER_KEYS.PRODUCT_ID,
      operator: PaginationOperators.EQUALS,
      value: "",
      touched: false,
      valid: false,
    },
  });

  const [debouncedProductId] = useDebouncedValue(
    searchFilterValues.searchByProductId.value,
    300,
  );

  const [debouncedProductName] = useDebouncedValue(
    searchFilterValues.searchByProductName.value,
    300,
  );

  const {
    handleFilterSearchChange,
    disabledStatusApplyFilter,
    isAllValuesEmpty,
  } = useCommonFilteringUtils({
    filterValues: searchFilterValues,
    setFilterValues: setSearchFilterValues,
  });

  const getQueryFilterParams = useCallback(() => {
    const filters: PaginationFilter[] = [];

    const productNameValue = debouncedProductName.trim();
    const productIdValue = debouncedProductId.trim();

    if (productNameValue) {
      filters.push({
        filterKey: ADMIN_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
        operator: PaginationOperators.REGEX,
        value: productNameValue,
        options: RegexOptions.I,
      });
    }

    if (productIdValue) {
      filters.push({
        filterKey: ADMIN_PRODUCT_FILTER_KEYS.PRODUCT_ID,
        operator: PaginationOperators.EQUALS,
        value: productIdValue,
      });
    }

    return filters;
  }, [debouncedProductId, debouncedProductName]);

  const validateProductName = useCallback((value: string) => {
    if (!value) return true;
    return isAlphaNumWithUnicodesWithSpaceDashWithEmptyString(value);
  }, []);

  const validateProductId = useCallback((value: string) => {
    if (!value) return true;
    return mongoDocumentIdRegex.test(value);
  }, []);

  useEffect(() => {
    const { productName = { value: "" }, _id = { value: "" } } =
      getFilterValues({
        valueKeys: Object.values(ADMIN_PRODUCT_FILTER_KEYS),
      });

    setSearchFilterValues((prev) => ({
      ...prev,
      searchByProductId: {
        ...prev.searchByProductId,
        value: _id.value,
        touched: true,
        valid: validateProductId(_id.value),
      },
      searchByProductName: {
        ...prev.searchByProductName,
        value: productName.value,
        touched: true,
        valid: validateProductName(productName.value),
      },
    }));
  }, [productsResponse, validateProductId, validateProductName]);

  return {
    isAllValuesEmpty,
    searchFilterValues,
    disabledStatusApplyFilter,
    validateProductId,
    validateProductName,
    getQueryFilterParams,
    handleFilterSearchChange,
  };
}
