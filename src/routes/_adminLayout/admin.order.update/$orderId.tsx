import {
  Grid,
  Group,
  Loader,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import FormNavigationActions from "~/client/components/FormNavigationActions/FormNavigationActions";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import { INITIAL_FILTER_VALUES } from "~/client/hooks/useOrdersFiltering";
import {
  CURRENCY,
  DEFAULT_PAGE_SIZE,
  sortingOptionsObj,
  toFixed,
} from "~/common/constants";
import { formatDate } from "~/common/localization/dates";
import {
  COURIERS,
  DELIVERY_METHODS,
  DeliveryMethod,
  ORDER_STATUSES,
  OrderStatus,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PaymentMethod,
  PaymentStatus,
} from "~/common/types/common";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import {
  getOrderById,
  updateOrder as updateOrderService,
} from "~/server/services/order.service";
import {
  IOrderResponse,
  IOrderUpdateResponse,
} from "~/server/types/common";
import { dynamicKey, MessageKey } from "~/common/localization/messages";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";
import {
  OrderUpdateData,
  validateOrderUpdate,
} from "~/server/validations/orderUpdateValidation";

export const Route = createFileRoute(
  "/_adminLayout/admin/order/update/$orderId",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { orderId } = Route.useParams();
  const navigate = useNavigate({ from: Route.fullPath });
  const [order, setOrder] = useState<IOrderResponse["order"]>(null);
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: getOrderByIdDataMutation, status } = useMutation<
    { data: string },
    IOrderResponse
  >({
    fn: (data) => withThrowGuard(data, getOrderByIdServerFn),
    onSuccess: ({ data }) => setOrder(data.order),
  });

  const { mutate: updateOrderMutation } = useMutation<
    { data: OrderUpdateData },
    IOrderUpdateResponse
  >({
    fn: (data) => withThrowGuard(data, updateOrderServerFn),
    onSuccess: () => showSuccessNotification(),
  });

  useEffect(() => {
    getOrderByIdDataMutation({ data: orderId });
  }, []);

  const navigateToOrders = () =>
    navigate({
      to: "/admin/orders",
      search: (prev: object) => ({
        ...prev,
        page: 1,
        size: DEFAULT_PAGE_SIZE,
        sort: sortingOptionsObj.latest,
        filter: INITIAL_FILTER_VALUES,
      }),
    });

  const patchOrder = (
    updater: (
      currentOrder: NonNullable<IOrderResponse["order"]>,
    ) => NonNullable<IOrderResponse["order"]>,
  ) => {
    setOrder((currentOrder) => (currentOrder ? updater(currentOrder) : null));
  };

  const statusOptions = Object.values(ORDER_STATUSES).map((value) => ({
    value,
    label: dynamicKey(`orderStatuses.${value}` as MessageKey),
  }));
  const paymentStatusOptions = Object.values(PAYMENT_STATUSES).map((value) => ({
    value,
    label: dynamicKey(`paymentStatuses.${value}` as MessageKey),
  }));
  const paymentMethodOptions = PAYMENT_METHODS.map((value) => ({
    value,
    label: dynamicKey(`paymentMethods.${value}` as MessageKey),
  }));
  const deliveryMethodOptions = DELIVERY_METHODS.map((value) => ({
    value,
    label: dynamicKey(`deliveryMethods.${value}` as MessageKey),
  }));
  const courierOptions = COURIERS.map((value) => ({
    value,
    label: dynamicKey(`couriers.${value}` as MessageKey),
  }));

  if (!order) {
    return status === "pending" ? <Loader /> : null;
  }

  const deliveryAddress = order.delivery?.address;
  const totals = order.totals;

  return (
    <Stack>
      <Group mt="md">
        <div>
          <Title order={2}>{order.orderCode}</Title>
          <Text c="dimmed" size="sm">
            {m.data()}: {formatDate(order.createdAt)}
          </Text>
        </div>
      </Group>

      <Grid>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Stack>
            <Paper withBorder p="md" radius="md">
              <Stack>
                <Title order={3}>{m.status()}</Title>
                <Select
                  label={m.status()}
                  data={statusOptions}
                  value={order.status}
                  onChange={(value) => {
                    if (value && value in ORDER_STATUSES) {
                      patchOrder((currentOrder) => ({
                        ...currentOrder,
                        status: value as OrderStatus,
                      }));
                    }
                  }}
                />
                <Select
                  label={m.paymentStatus()}
                  data={paymentStatusOptions}
                  value={order.paymentStatus}
                  onChange={(value) => {
                    if (value && value in PAYMENT_STATUSES) {
                      patchOrder((currentOrder) => ({
                        ...currentOrder,
                        paymentStatus: value as PaymentStatus,
                      }));
                    }
                  }}
                />
                <Select
                  label={m.paymentMethod()}
                  data={paymentMethodOptions}
                  value={order.paymentMethod}
                  onChange={(value) => {
                    if (
                      value &&
                      PAYMENT_METHODS.some((method) => method === value)
                    ) {
                      patchOrder((currentOrder) => ({
                        ...currentOrder,
                        paymentMethod: value as PaymentMethod,
                      }));
                    }
                  }}
                />
              </Stack>
            </Paper>

            <Paper withBorder p="md" radius="md">
              <Stack>
                <Title order={3}>{m.delivery()}</Title>
                <Select
                  label={m.delivery()}
                  data={deliveryMethodOptions}
                  value={order.delivery?.method ?? null}
                  onChange={(value) => {
                    if (
                      value &&
                      DELIVERY_METHODS.some((method) => method === value)
                    ) {
                      patchOrder((currentOrder) => ({
                        ...currentOrder,
                        delivery: {
                          ...currentOrder.delivery,
                          method: value as DeliveryMethod,
                        },
                      }));
                    }
                  }}
                />
                <Select
                  label={m.courier()}
                  data={courierOptions}
                  value={order.delivery?.courier ?? null}
                  onChange={(value) => {
                    const courier = COURIERS.find((option) => option === value);
                    if (courier) {
                      patchOrder((currentOrder) => ({
                        ...currentOrder,
                        delivery: {
                          ...currentOrder.delivery,
                          courier,
                        },
                      }));
                    }
                  }}
                />
                <TextInput
                  label={m.address()}
                  value={deliveryAddress?.street ?? ""}
                  onChange={(event) =>
                    patchOrder((currentOrder) => ({
                      ...currentOrder,
                      delivery: {
                        ...currentOrder.delivery,
                        address: {
                          ...currentOrder.delivery?.address,
                          street: event.currentTarget.value,
                        },
                      },
                    }))
                  }
                />
                <Textarea
                  label={m.adminNotes()}
                  value={order.adminNotes ?? ""}
                  onChange={(event) =>
                    patchOrder((currentOrder) => ({
                      ...currentOrder,
                      adminNotes: event.currentTarget.value,
                    }))
                  }
                />
              </Stack>
            </Paper>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack>
            <Paper withBorder p="md" radius="md">
              <Stack>
                <Title order={3}>{m.customer()}</Title>
                <TextInput
                  label={m.firstName()}
                  value={order.customer.firstName}
                  readOnly
                />
                <TextInput
                  label={m.lastName()}
                  value={order.customer.lastName}
                  readOnly
                />
                <TextInput
                  label={m.email()}
                  value={order.customer.email}
                  readOnly
                />
                <TextInput
                  label={m.phone()}
                  value={order.customer.phone}
                  readOnly
                />
              </Stack>
            </Paper>

            <Paper withBorder p="md" radius="md">
              <Stack>
                <Title order={3}>{m.items()}</Title>
                <Table.ScrollContainer minWidth={360}>
                  <Table>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>{m.id()}</Table.Th>
                        <Table.Th>{m.size()}</Table.Th>
                        <Table.Th>{m.quantity()}</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {order.products.map((product, index) => (
                        <Table.Tr
                          key={`${product.productId}-${product.size}-${index}`}
                        >
                          <Table.Td>
                            <Link
                              to="/product/$id"
                              params={{ id: product.productId }}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {product.productId}
                            </Link>
                          </Table.Td>
                          <Table.Td>{product.size}</Table.Td>
                          <Table.Td>{product.quantity}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
                <Stack gap="xs">
                  <Text>
                    {m.amount()}: {toFixed(totals?.subtotalMinor ?? 0)}{" "}
                    {CURRENCY}
                  </Text>
                  <Text>
                    {m.delivery()}:{" "}
                    {totals?.deliveryPriceMinor == null
                      ? "—"
                      : `${toFixed(totals.deliveryPriceMinor)} ${CURRENCY}`}
                  </Text>
                  <Text fw={700}>
                    {m.totalPrice()}:{" "}
                    {`${toFixed(totals?.subtotalMinor ?? 0)} ${CURRENCY}`}
                  </Text>
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Grid.Col>
      </Grid>

      <FormNavigationActions
        isValid
        isEditMode
        handleSubmit={() => {
          void updateOrderMutation({
            data: {
              id: order._id,
              status: order.status,
              paymentStatus: order.paymentStatus,
              paymentMethod: order.paymentMethod,
              delivery: {
                method: order.delivery?.method ?? null,
                courier: order.delivery?.courier ?? null,
                address: {
                  street: order.delivery?.address?.street ?? null,
                },
              },
              adminNotes: order.adminNotes ?? "",
            },
          });
        }}
        cancelAction={navigateToOrders}
      />
    </Stack>
  );
}

const updateOrderServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: OrderUpdateData) =>
    schemaValidationResponse<typeof data>(validateOrderUpdate(data)),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validOrder) => updateOrderService(validOrder)),
    ),
  );

export const getOrderByIdServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () => withErrorGuard(data, (validId) => getOrderById(validId.id)),
    ),
  );
