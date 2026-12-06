import { DEFAULT_PAGE_SIZE } from "../constants/pagination";
import type {
  PaginationFilter,
  PaginationQuery,
  PaginationSort,
} from "../types/pagination";

export default function extractQuery(url: string) {
  const paginationQuery: PaginationQuery = {
    size: DEFAULT_PAGE_SIZE,
    page: 0,
    sort: [],
    filter: [],
  };
  const { searchParams } = new URL(url);
  if (searchParams.has("sort")) {
    paginationQuery.sort = [JSON.parse(searchParams.get("sort") ?? "")].map(
      (sortObj: PaginationSort) => sortObj,
    );
  }
  if (searchParams.has("filter")) {
    paginationQuery.filter = JSON.parse(searchParams.get("filter") ?? "[]").map(
      (sortObj: PaginationFilter) => sortObj,
    );
  }
  if (searchParams.has("page"))
    paginationQuery.page =
      Math.abs(Number(searchParams.get("page"))) || paginationQuery.page;
  if (searchParams.has("size"))
    paginationQuery.size =
      Math.abs(Number(searchParams.get("size"))) || paginationQuery.size;

  return paginationQuery;
}
