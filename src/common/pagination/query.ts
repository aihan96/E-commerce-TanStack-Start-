import { sortingOptionsObj } from "../constants/pagination";
import type {
  PaginationFilter,
  SortOptionKey,
  ValueFromQuerySting,
} from "../types/pagination";
import extractQuery from "./extractQuery";

export const getSortValues = ({
  valueKeys,
  url,
}: {
  valueKeys: string[];
  url?: string;
}) => {
  const queryUrl = url ?? window.location.href;
  const extractedQuery = extractQuery(queryUrl);
  return (extractedQuery.sort ?? []).reduce(
    (prev: ValueFromQuerySting, curr) => {
      if (valueKeys.includes(curr.sortKey)) {
        const newObj = { [curr.sortKey]: curr.order };
        const keyVal = Object.keys(sortingOptionsObj).find(
          (opt) =>
            JSON.stringify(sortingOptionsObj[opt as SortOptionKey]) ===
              JSON.stringify(newObj) && opt,
        );
        return {
          ...prev,
          [curr.sortKey]: { value: keyVal },
        } as ValueFromQuerySting;
      }
      return prev;
    },
    {},
  );
};

export const getFilterValues = <T extends string>({
  valueKeys,
  url,
}: {
  valueKeys: readonly T[];
  url?: string;
}) => {
  const queryUrl = url ?? window.location.href;
  const extractedQuery = extractQuery(queryUrl);

  return (extractedQuery.filter ?? []).reduce(
    (prev: ValueFromQuerySting<T>, curr) => {
      if (valueKeys.includes(curr.filterKey as T)) {
        return {
          ...prev,
          [curr.filterKey]: { value: curr.value },
        } as ValueFromQuerySting<T>;
      }
      return prev;
    },
    {} as ValueFromQuerySting<T>,
  );
};

export const filterQueryStringFilterFromObject = (
  query: PaginationFilter[],
  objectToCompare: Record<string, unknown>,
) => {
  return query.filter((filter) => filter.filterKey in objectToCompare);
};
