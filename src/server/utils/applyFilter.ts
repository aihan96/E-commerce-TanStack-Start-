import { PaginationFilter, PaginationOperators } from "~/common/types/common";

const operations = {
  or: "$or",
  and: "$and",
};

export const mappedFilters = (
  filter: PaginationFilter[],
  customMapping: Record<string, string> = {},
) =>
  filter.map((filterOption) => {
    const constructedObj: { [x: string]: any } = {
      [`$${filterOption.operator}`]:
        filterOption.operator === PaginationOperators.REGEX
          ? new RegExp(filterOption.value)
          : filterOption.value,
    };
    if (filterOption.options) {
      constructedObj["$options"] = filterOption.options;
    }
    if (customMapping[filterOption.filterKey]) {
      return { [customMapping[filterOption.filterKey]]: constructedObj };
    }
    return { [filterOption.filterKey]: constructedObj };
  });

export const logicalOperationQuery = (value: keyof typeof operations) => {
  if (value in operations) return operations[value];
  return operations.or;
};

export const getFilters = (
  page: number,
  filter: PaginationFilter[],
  filterLogicalQuery: keyof typeof operations,
  customMapping: Record<string, string> = {},
) => {
  const zeroBasedPage = page > 0 ? page - 1 : 0;

  const getMappedFilters = mappedFilters(filter ?? [], customMapping);
  const filterLogicalOperationQuery = logicalOperationQuery(filterLogicalQuery);
  const appliedFilters = !!getMappedFilters.length
    ? {
        [filterLogicalOperationQuery]: getMappedFilters,
      }
    : {};

  return { zeroBasedPage, appliedFilters };
};
