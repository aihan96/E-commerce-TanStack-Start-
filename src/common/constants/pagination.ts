import type {
  SortOptionKey,
  SortingCriteria,
  SortingOptionsMap,
} from "../types/pagination";

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10];
export const SORTING_OPTIONS = ["latest", "oldest", "cheapest", "expensive"];
export const SORT_KEY_OPTIONS: SortingCriteria["sortKey"][] = [
  "createdAt",
  "price",
];
export const SORT_ORDER_OPTIONS: SortingCriteria["order"][] = ["asc", "desc"];

export const initialProductPageSearchParams = {
  page: 1,
  size: DEFAULT_PAGE_SIZE,
  sort: { sortKey: "createdAt", order: "desc" },
};

export const sortingOptionsObj = {
  latest: { sortKey: "createdAt", order: "desc" },
  oldest: { sortKey: "createdAt", order: "asc" },
  cheapest: { sortKey: "price", order: "asc" },
  expensive: { sortKey: "price", order: "desc" },
} satisfies SortingOptionsMap;

export function getSortingOptionKey(
  criteria?: Partial<SortingCriteria>,
): SortOptionKey {
  return (
    (Object.keys(sortingOptionsObj) as SortOptionKey[]).find((key) => {
      const option = sortingOptionsObj[key];
      return (
        option.sortKey === criteria?.sortKey && option.order === criteria?.order
      );
    }) ?? "latest"
  );
}
