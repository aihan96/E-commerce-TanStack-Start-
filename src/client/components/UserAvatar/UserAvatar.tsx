import { Avatar, Menu, Text, UnstyledButton, rem } from "@mantine/core";
import {
  IconLogin2,
  IconLogout,
  IconSettings,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import cx from "clsx";
import { useEffect, useState } from "react";
import { useUserCartContext } from "~/client/context/userCartContext";
import { useUserContext } from "~/client/context/userContext";
import useFetchCart from "~/client/hooks/useFetchCart";
import useLocalCart from "~/client/hooks/useLocalCart";
import { useMutation } from "~/client/hooks/useMutation";
import { DEFAULT_PAGE_SIZE } from "~/common/constants";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import { m } from "~/paraglide/messages";
import { mergeLocalCart } from "~/server/services/cart.service";
import { fetchUserData, logoutUser } from "~/server/services/user.service";
import {
  IMergeLocalCartResponse,
  IUserData,
  IUserLogoutResponse,
  NewCartItem,
} from "~/server/types/common";
import {
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { validateCartItems } from "~/server/validations/cartValidations";
import classes from "./userAvatar.module.css";

export default function UserAvatar() {
  const router = useRouter();
  const navigate = useNavigate();
  const [userMenuOpened, setUserMenuOpened] = useState(false);

  const { localItems, resetLocalItems } = useLocalCart();
  const { user, setUser } = useUserContext();
  const { setUserItems } = useUserCartContext();

  const { getUserCartDataMutation } = useFetchCart();

  const { mutate: userLogoutMutation } = useMutation<
    { data: typeof user },
    IUserLogoutResponse
  >({
    fn: () => withThrowGuard(undefined, userLogoutServerFn),
    onSuccess: async () => {
      setUser(null);
      setUserItems([]);
      await router.invalidate();
      router.navigate({ to: "/" });
    },
  });

  const { mutate: mergeLocalCartMutation } = useMutation<
    { data: NewCartItem[] },
    IMergeLocalCartResponse
  >({
    fn: (vars) => withThrowGuard(vars, mergeLocalCartServerFn),
    onSuccess: async ({ data }) => {
      resetLocalItems();
      setUserItems(data.cart);
    },
  });

  const handleUserLogout = async () => {
    await userLogoutMutation();
  };

  const { mutate: getUserDataMutation } = useMutation<
    { data: typeof user },
    IUserData
  >({
    fn: () => withThrowGuard(undefined, getUserDataServerFn),
    onSuccess: async ({ data }) => {
      setUser(data.user);
      if (data.user) {
        handleCartMergeAndFetch();
      }
    },
  });

  const handleCartMergeAndFetch = async () => {
    if (!!localItems.length) {
      const cartItems = localItems.map(({ _id, ...rest }) => rest);
      await mergeLocalCartMutation({ data: cartItems });
    } else {
      await getUserCartDataMutation();
    }
  };

  const handleUserDataFetch = async () => {
    await getUserDataMutation();
  };

  const redirectToLogin = () => {
    navigate({ to: "/login" });
  };

  const redirectToOrders = () => {
    navigate({
      to: "/orders",
      search: (prev: object) => ({
        ...prev,
        page: 1,
        size: DEFAULT_PAGE_SIZE,
        sort: { sortKey: "createdAt", order: "desc" },
      }),
    });
  };

  const redirectToAccount = () => {
    navigate({ to: "/account" });
  };

  useEffect(() => {
    handleUserDataFetch();
  }, []);

  return (
    <div className={classes.header}>
      <Menu
        width={260}
        position="bottom-end"
        transitionProps={{ transition: "pop-top-right", duration: 150 }}
        onClose={() => setUserMenuOpened(false)}
        onOpen={() => setUserMenuOpened(true)}
        withinPortal
      >
        <Menu.Target>
          <UnstyledButton
            className={cx(classes.user, {
              [classes.userActive]: userMenuOpened,
            })}
          >
            <Avatar radius="xl" color="blue" size={35} />
          </UnstyledButton>
        </Menu.Target>
        {!user ? (
          // not logged in
          <Menu.Dropdown>
            <Menu.Item
              onClick={redirectToLogin}
              leftSection={
                <IconLogin2
                  style={{ width: rem(16), height: rem(16) }}
                  stroke={1.5}
                />
              }
            >
              {m.signin()}
            </Menu.Item>
          </Menu.Dropdown>
        ) : (
          // logged in
          <Menu.Dropdown>
            <Menu.Label>
              <Text fw={500} size="sm" lh={1}>
                {`${user.firstName} ${user.lastName}`}
              </Text>
            </Menu.Label>
            <Menu.Divider />
            <Menu.Item
              onClick={redirectToOrders}
              leftSection={
                <IconTruckDelivery
                  style={{ width: rem(16), height: rem(16) }}
                  stroke={1.5}
                />
              }
            >
              {m.orders()}
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              onClick={redirectToAccount}
              leftSection={
                <IconSettings
                  style={{ width: rem(16), height: rem(16) }}
                  stroke={1.5}
                />
              }
            >
              {m.accountSettings()}
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item
              onClick={handleUserLogout}
              leftSection={
                <IconLogout
                  style={{ width: rem(16), height: rem(16) }}
                  stroke={1.5}
                />
              }
            >
              {m.logout()}
            </Menu.Item>
          </Menu.Dropdown>
        )}
      </Menu>
    </div>
  );
}

const userLogoutServerFn = createServerFn({
  method: "POST",
})
  .middleware([databaseMiddleware])
  .handler(async () => await withErrorGuard({}, () => logoutUser()));

const getUserDataServerFn = createServerFn({
  method: "GET",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .handler(async (ctx) => {
    return handleRedirectOrFetch(
      () => handleIsUserRedirect(!!ctx.context.userId, false),
      () => withErrorGuard(ctx, () => fetchUserData(ctx.context.userId!)),
    );
  });

const mergeLocalCartServerFn = createServerFn({
  method: "POST",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator((data: NewCartItem[]) =>
    schemaValidationResponse<typeof data>(validateCartItems(data)),
  )
  .handler(async (ctx) => {
    const { data, context } = ctx;
    return handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data, (validData) =>
          mergeLocalCart(context.userId!, validData),
        ),
    );
  });
