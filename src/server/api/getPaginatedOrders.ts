import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import { getPaginatedOrders } from "~/server/services/order.service";
import {
  handleIsAdminRedirect,
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import extractQuery from "~/common/pagination/extractQuery";
import { withErrorGuard } from "~/server/utils/validationResponse";

export const getAdminPaginatedOrdersServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, () => {
          const request = getRequest();
          return getPaginatedOrders(
            extractQuery(request.headers.get("referer")!),
          );
        }),
    ),
  );

export const getUserPaginatedOrdersServerFn = createServerFn({
  method: "GET",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data, () => {
          const request = getRequest();
          return getPaginatedOrders(
            extractQuery(request.headers.get("referer")!),
            context.userId!,
          );
        }),
    ),
  );
