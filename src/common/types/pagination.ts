import type { MessageKey } from "../localization/messages";

export enum PaginationOperators {
  REGEX = "regex",
  EQUALS = "eq",
  LESS_THAN = "lt",
  LESS_THAN_OR_EQUAL = "lte",
  GREATER_THAN = "gt",
  GREATER_THAN_OR_EQUAL = "gte",
}

export enum RegexOptions {
  I = "i",
}

export enum LogicalQueryOperator {
  or = "$or",
}

export type PaginationFilter = {
  filterKey: string;
  value: any;
  operator: PaginationOperators;
  options?: string;
};

export type PaginationSort = {
  sortKey: string;
  order: "" | "asc" | "desc";
};

export type PaginationQuery = {
  size?: number;
  page?: number;
  filter?: PaginationFilter[];
  sort?: PaginationSort[];
};

export type SortingOptionsMap = Record<SortOptionKey, SortingCriteria>;
export type SortOptionKey = "latest" | "oldest" | "cheapest" | "expensive";
export type SortingCriteria = {
  sortKey: "createdAt" | "price";
  order: "asc" | "desc";
};

export type SearchState = Required<Pick<PaginationQuery, "page" | "size">> & {
  sort: PaginationSort;
};

export type QueryLink = {
  link: string;
  search?: SearchState;
  filter?: PaginationFilter[];
  label: MessageKey;
};

export type ValueFromQuerySting<T extends string = string> = Partial<
  Record<T, { value: string }>
>;
