import {
  Accordion,
  Badge,
  Button,
  Group,
  Image,
  Table,
  Text,
} from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { Fragment, useMemo } from "react";
import {
  CURRENCY,
  getImageUrl,
  toFixed,
} from "~/common/constants";
import { formatDate } from "~/common/localization/dates";
import {
  ORDER_STATUSES,
  OrderStatus,
  PAYMENT_STATUSES,
  PaymentStatus,
} from "~/common/types/common";
import { m } from "~/paraglide/messages";
import { IPaginatedOrdersResponse } from "~/server/types/common";
import { dynamicKey, MessageKey } from "~/common/localization/messages";

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  [ORDER_STATUSES.pending]: "yellow",
  [ORDER_STATUSES.awaiting_delivery_price]: "orange",
  [ORDER_STATUSES.confirmed]: "cyan",
  [ORDER_STATUSES.processing]: "blue",
  [ORDER_STATUSES.shipped]: "indigo",
  [ORDER_STATUSES.delivered]: "green",
  [ORDER_STATUSES.cancelled]: "red",
  [ORDER_STATUSES.refunded]: "pink",
};

const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  [PAYMENT_STATUSES.unpaid]: "orange",
  [PAYMENT_STATUSES.pending]: "yellow",
  [PAYMENT_STATUSES.paid]: "green",
  [PAYMENT_STATUSES.failed]: "red",
  [PAYMENT_STATUSES.refunded]: "pink",
};

const BADGE_FIXED_WIDTH = {
  root: {
    width: "fit-content",
    maxWidth: "100%",
  },
  label: {
    overflow: "visible",
    textOverflow: "unset",
    whiteSpace: "nowrap",
  },
} as const;

type OrdersTableProps = {
  orders: IPaginatedOrdersResponse["orders"];
  isAdmin?: boolean;
};

export default function OrdersTable({
  orders,
  isAdmin = true,
}: OrdersTableProps) {
  const ths = useMemo(
    () => (
      <Table.Tr>
        <Table.Th>{m.id()}</Table.Th>
        <Table.Th>{m.customer()}</Table.Th>
        <Table.Th>{m.status()}</Table.Th>
        <Table.Th>{m.paymentStatus()}</Table.Th>
        <Table.Th>{m.paymentMethod()}</Table.Th>
        <Table.Th>{m.delivery()}</Table.Th>
        <Table.Th>{m.totalPrice()}</Table.Th>
        <Table.Th>{m.data()}</Table.Th>
        <Table.Th></Table.Th>
      </Table.Tr>
    ),
    [],
  );

  const rows = useMemo(
    () =>
      orders.map((order) => {
        const paymentStatusLabel =
          `paymentStatuses.${order.paymentStatus}` as MessageKey;
        const orderStatusLabel = `orderStatuses.${order.status}` as MessageKey;

        return (
          <Fragment key={order._id}>
            <Table.Tr>
              <Table.Td>
                <Text>{order.orderCode}</Text>
              </Table.Td>
              <Table.Td>
                <div>
                  {order.customer.firstName} {order.customer.lastName}
                </div>
                <div>{order.customer.email}</div>
                <Text>{order.customer.phone}</Text>
              </Table.Td>
              <Table.Td>
                <Badge
                  variant="light"
                  color={ORDER_STATUS_COLORS[order.status]}
                  styles={BADGE_FIXED_WIDTH}
                >
                  {dynamicKey(orderStatusLabel)}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Badge
                  variant="light"
                  styles={BADGE_FIXED_WIDTH}
                  color={PAYMENT_STATUS_COLORS[order.paymentStatus]}
                >
                  {dynamicKey(paymentStatusLabel)}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Badge variant="light" color="gray" styles={BADGE_FIXED_WIDTH}>
                  {order.paymentMethod}
                </Badge>
              </Table.Td>
              <Table.Td>{order.delivery?.courier || ""}</Table.Td>
              <Table.Td>
                {toFixed(order.totals?.subtotalMinor || 0)} {CURRENCY}
              </Table.Td>
              <Table.Td>{formatDate(order.createdAt)}</Table.Td>
              <Table.Td width={"5%"}>
                {isAdmin && (
                  <Button
                    p={"xs"}
                    type="button"
                    variant={"light"}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    renderRoot={(props) => (
                      <Link
                        to={`/admin/order/update/$orderId`}
                        params={{ orderId: order._id }}
                        {...props}
                      >
                        <IconChevronRight stroke={2} />
                      </Link>
                    )}
                  />
                )}
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td colSpan={ths.props.children.length}>
                <Accordion
                  variant="unstyled"
                  chevronPosition="left"
                  chevronIconSize={25}
                >
                  <Accordion.Item value={order._id}>
                    <Accordion.Control py={"xs"}>
                      {m.products()}
                    </Accordion.Control>
                    <Accordion.Panel>
                      {order.products.map((product, index) => (
                        <Group
                          key={`${product.productId}-${product.size}-${index}`}
                        >
                          {product.thumbnail && (
                            <Link
                              target="_blank"
                              to={`/product/$id`}
                              params={{ id: product.productId }}
                              aria-label="Open product in new tab"
                            >
                              <Image
                                src={getImageUrl(product.thumbnail)}
                                alt=""
                                w={48}
                                h={48}
                                fit="contain"
                                radius="sm"
                                loading="lazy"
                                decoding="async"
                              />
                            </Link>
                          )}
                          <Badge variant="outline" color="blue" p={"sm"}>
                            <Text>
                              {product.quantity} - {product.size}
                            </Text>
                          </Badge>
                        </Group>
                      ))}
                    </Accordion.Panel>
                  </Accordion.Item>
                </Accordion>
              </Table.Td>
            </Table.Tr>
          </Fragment>
        );
      }),
    [isAdmin, orders, ths],
  );

  return (
    <Table.ScrollContainer minWidth={700}>
      <Table highlightOnHover withTableBorder>
        <Table.Thead>{ths}</Table.Thead>
        <Table.Tbody>{rows}</Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
