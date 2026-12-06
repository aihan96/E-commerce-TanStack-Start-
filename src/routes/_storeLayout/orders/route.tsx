import { Grid } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import OrdersTable from "~/client/components/OrdersTable/OrdersTable";
import Pagination from "~/client/components/Pagination/Pagination";
import usePaginatedOrders from "~/client/hooks/usePaginatedOrders";
import { m } from "~/paraglide/messages";
import { adminQueryValidationSchema } from "~/server/validations/adminQueryValidationSchema";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/orders")({
  ssr: false,
  component: RouteComponent,
  validateSearch: adminQueryValidationSchema,
  head: () => ({
    meta: seo({
      title: "Order history | TanStack Commerce",
      description:
        "View your order history and review previous purchases from TanStack Commerce.",
    }),
  }),
});

function RouteComponent() {
  const { page = 1, size, sort, filter } = Route.useSearch();
  const { ordersResponse } = usePaginatedOrders({
    isAdmin: false,
    query: { page, size, sort, filter },
  });

  return (
    <>
      <Grid mb={"lg"} mx={"md"} my={"xl"}>
        <Grid.Col span={{ base: 12 }}>
          <h1>{m.orders()}</h1>
          {ordersResponse.orders.length ? (
            <>
              <OrdersTable orders={ordersResponse.orders} isAdmin={false} />
              <Pagination
                page={page - 1}
                totalPages={ordersResponse.totalPages}
              />
            </>
          ) : (
            <EmptyState />
          )}
        </Grid.Col>
      </Grid>
    </>
  );
}
