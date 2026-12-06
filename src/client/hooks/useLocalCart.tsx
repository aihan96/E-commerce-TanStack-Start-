import { useEffect, useState } from "react";
import { sizeOrder } from "~/common/constants";
import { mongoDocumentIdRegex } from "~/common/regex/regex";
import { m } from "~/paraglide/messages";
import { ICartItem, NewCartItem } from "~/server/types/common";
import { useLocalCartContext } from "../context/localCartContext";
import useCommonNotifications from "./useCommonNotifications";

export default function useLocalCart(
  { skip }: { skip?: boolean } = { skip: false },
) {
  const [isLoadedItems, setIsLoadedItems] = useState(false);
  const { localItems, setLocalItems } = useLocalCartContext();

  const { showSuccessNotification } = useCommonNotifications();

  const createLocalCartItem = (
    size: string,
    productId: string,
    quantity: number,
  ) => {
    return isValidLocalCartItemProperties({ size, productId, quantity })
      ? ({
          _id: crypto.randomUUID(),
          size,
          productId,
          quantity,
        } as ICartItem)
      : null;
  };

  const isValidLocalCartItemProperties = ({
    size,
    productId,
    quantity,
  }: {
    size: string;
    productId: string;
    quantity: number;
  }) => {
    if (
      !sizeOrder.includes(size) ||
      !mongoDocumentIdRegex.test(productId) ||
      quantity < 1
    ) {
      return false;
    }
    return true;
  };

  const getLocalCartItems = (): ICartItem[] => {
    const stored = localStorage.getItem("CART_STORAGE");
    const parsed = stored ? JSON.parse(stored) : [];
    const filtered = parsed.filter((item: ICartItem) =>
      isValidLocalCartItemProperties({
        size: item.size,
        productId: item.productId,
        quantity: item.quantity,
      }),
    );
    if (stored && filtered.length !== parsed.length) {
      localStorage.setItem("CART_STORAGE", JSON.stringify(filtered));
    }
    return filtered;
  };

  const handleAddToLocalCart = ({ size, productId, quantity }: NewCartItem) => {
    const newCartItem = createLocalCartItem(size, productId, quantity);
    if (!newCartItem) {
      return;
    }
    setLocalItems((prev) => {
      const existingItem = prev.find(
        (cartItem) =>
          cartItem.productId === productId && cartItem.size === size,
      );

      if (!existingItem) {
        return [...prev, newCartItem];
      }

      return prev.map((cartItem) =>
        cartItem._id === existingItem._id
          ? { ...cartItem, quantity: cartItem.quantity + quantity }
          : cartItem,
      );
    });
    showSuccessNotification(
      m["notifications.addedToCart"](),
      m["notifications.addedToCartMessage"](),
    );
  };

  const resetLocalItems = () => {
    setLocalItems([]);
    localStorage.removeItem("CART_STORAGE");
  };

  const handleRemoveFromLocalCart = (id: string) => {
    setLocalItems((prev) =>
      prev.filter((cartItem: ICartItem) => cartItem._id !== id),
    );
  };

  useEffect(() => {
    if (isLoadedItems) {
      localStorage.setItem("CART_STORAGE", JSON.stringify(localItems));
    }
  }, [isLoadedItems, localItems]);

  useEffect(() => {
    if (skip) return;
    const localStorageItems = getLocalCartItems();
    if (localItems.length !== localStorageItems.length) {
      setLocalItems(localStorageItems);
    }
    setIsLoadedItems(true);
  }, [skip]);

  return {
    localItems,
    isLoadedItems,
    resetLocalItems,
    createLocalCartItem,
    handleAddToLocalCart,
    handleRemoveFromLocalCart,
  };
}
