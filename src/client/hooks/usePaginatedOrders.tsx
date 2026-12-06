import { useCallback, useEffect, useState } from "react";
import { PaginationQuery } from "~/common/types/common";
import {
  getAdminPaginatedOrdersServerFn,
  getUserPaginatedOrdersServerFn,
} from "~/server/api/getPaginatedOrders";
import { IPaginatedOrdersResponse } from "~/server/types/common";
import { withThrowGuard } from "~/server/utils/validationResponse";
import { useMutation } from "./useMutation";

const EMPTY_ORDERS_RESPONSE: IPaginatedOrdersResponse = {
  orders: [],
  totalPages: 0,
  size: 0,
  page: 0,
};

export default function usePaginatedOrders({
  isAdmin,
  query,
}: {
  isAdmin: boolean;
  query: PaginationQuery;
}) {
  const [ordersResponse, setOrdersResponse] =
    useState<IPaginatedOrdersResponse>(EMPTY_ORDERS_RESPONSE);

  const fetchOrders = useCallback(
    () =>
      withThrowGuard(
        undefined,
        isAdmin
          ? getAdminPaginatedOrdersServerFn
          : getUserPaginatedOrdersServerFn,
      ),
    [isAdmin],
  );

  const handleOrdersSuccess = useCallback(
    ({ data }: { data: IPaginatedOrdersResponse }) => setOrdersResponse(data),
    [],
  );

  const { mutate: getOrdersDataMutation } = useMutation<
    undefined,
    IPaginatedOrdersResponse
  >({
    fn: fetchOrders,
    onSuccess: handleOrdersSuccess,
  });

  const getOrdersDataHandle = useCallback(
    () => getOrdersDataMutation(),
    [getOrdersDataMutation],
  );

  useEffect(() => {
    getOrdersDataHandle();
  }, [getOrdersDataHandle, query.page, query.size, query.sort, query.filter]);

  return { ordersResponse, getOrdersDataHandle };
}
