import { CloseButton, Image, Paper, Table, useMatches } from "@mantine/core";
import { Link } from "@tanstack/react-router";
import { useCallback } from "react";
import { useUserCartContext } from "~/client/context/userCartContext";
import { CURRENCY, getImageUrl, toFixed } from "~/common/constants";
import { m } from "~/paraglide/messages";
import { ICartItem, ICartItemWithProduct } from "~/server/types/common";

type CheckoutProductsTableProps = {
  cartItems: ICartItemWithProduct[];
  handleProductDelete: (item: ICartItem) => void;
};

export default function CheckoutProductsTable({
  cartItems,
  handleProductDelete,
}: CheckoutProductsTableProps) {
  const { userItems } = useUserCartContext();

  const imageSize = useMatches({
    base: undefined,
    sm: 200,
  });

  const renderTableData = useCallback((cartItems: ICartItemWithProduct[]) => {
    if (!cartItems.length) return null;
    return cartItems.map((cartItem) => {
      const mappedCartItem = {
        _id: cartItem._id,
        size: cartItem.size,
        quantity: cartItem.quantity,
        productId: cartItem.product._id.toString(),
      };
      return (
        <Table.Tr
          key={cartItem._id}
          // bg={"red.2"}
        >
          <Table.Td>
            <CloseButton onClick={() => handleProductDelete(mappedCartItem)} />
          </Table.Td>
          <Table.Td>
            <Link
              className={"link"}
              to={`/product/$id`}
              params={{ id: cartItem.product._id }}
            >
              <Image
                maw={imageSize}
                src={getImageUrl(cartItem.product.thumbnail)}
              />
              {cartItem.product.productName}
            </Link>
            <div className="mantine-hidden-from-sm">
              <div>
                {m.size()} - {cartItem.size}
              </div>
              <div>
                {m.quantity()} - {cartItem.quantity}
              </div>
              <div>
                {m.price()} - {toFixed(cartItem.product.price ?? 0)} {CURRENCY}
              </div>
            </div>
          </Table.Td>
          <Table.Td className="mantine-visible-from-sm">
            {cartItem.size}
          </Table.Td>
          <Table.Td className="mantine-visible-from-sm">
            {cartItem.quantity}
          </Table.Td>
          <Table.Td className="mantine-visible-from-sm">
            {toFixed(cartItem.product.price ?? 0)} {CURRENCY}
          </Table.Td>
        </Table.Tr>
      );
    });
  }, []);

  return (
    <Paper withBorder shadow="md" radius="md">
      <Table.ScrollContainer minWidth={300}>
        <Table highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th></Table.Th>
              <Table.Th></Table.Th>
              <Table.Th className="mantine-visible-from-sm">
                {m.size()}
              </Table.Th>
              <Table.Th className="mantine-visible-from-sm">
                {m.quantity()}
              </Table.Th>
              <Table.Th className="mantine-visible-from-sm">
                {m.price()}
              </Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {renderTableData(cartItems)}
            {renderTableData(userItems)}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Paper>
  );
}
