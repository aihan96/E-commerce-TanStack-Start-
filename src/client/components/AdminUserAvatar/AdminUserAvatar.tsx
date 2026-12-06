import { Avatar, Menu, Text, UnstyledButton, rem } from "@mantine/core";
import { IconLogout, IconSettings } from "@tabler/icons-react";
import { useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import cx from "clsx";
import { useEffect, useState } from "react";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { fetchAdminData, logoutAdmin } from "~/server/services/admin.service";
import {
  IAdminDataResponse,
  IAdminLogoutResponse,
} from "~/server/types/common";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import classes from "./adminUserAvatar.module.css";

export default function AdminUserAvatar() {
  const router = useRouter();
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const [adminData, setAdminData] = useState<IAdminDataResponse["admin"]>(null);

  const { mutate: getAdminDataMutation } = useMutation<
    { data: typeof adminData },
    IAdminDataResponse
  >({
    fn: () => withThrowGuard(undefined, getAdminDataServerFn),
    onSuccess: async ({ data }) => {
      setAdminData(data.admin);
    },
  });

  const { mutate: adminLogoutMutation } = useMutation<
    { data: typeof adminData },
    IAdminLogoutResponse
  >({
    fn: () => withThrowGuard(undefined, adminLogoutServerFn),
    onSuccess: async () => {
      await router.invalidate();
      router.navigate({ to: "/admin/login" });
    },
  });

  const adminLogoutHandle = async () => {
    await adminLogoutMutation();
  };

  const getAdminDataHandle = async () => {
    await getAdminDataMutation();
  };

  useEffect(() => {
    getAdminDataHandle();
  }, []);

  return (
    <div className={classes.header}>
      <Menu
        withinPortal
        width={260}
        position="bottom-end"
        transitionProps={{ transition: "pop-top-right", duration: 150 }}
        onClose={() => setUserMenuOpened(false)}
        onOpen={() => setUserMenuOpened(true)}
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
        {!!adminData && (
          <Menu.Dropdown>
            <Menu.Label>
              <Text fw={500} size="sm" lh={1}>
                {adminData.name}
              </Text>
            </Menu.Label>
            <Menu.Divider />
            <Menu.Item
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
              onClick={adminLogoutHandle}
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

const adminLogoutServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async () => await withErrorGuard({}, () => logoutAdmin()));

const getAdminDataServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async (ctx) => {
    return handleRedirectOrFetch(
      () => {
        return handleIsAdminRedirect(ctx.context.isAdmin);
      },
      () => withErrorGuard(ctx, () => fetchAdminData(ctx.context.userId!)),
    );
  });
