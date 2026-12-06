import { createServerFn } from "@tanstack/react-start";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import {
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "../utils/routeGuards";
import { withErrorGuard } from "../utils/validationResponse";
import { getCart } from "../services/cart.service";

export const getUserCartDataServerFn = createServerFn({
  method: "GET",
})
  .middleware([isUserMiddleware, databaseMiddleware])
  .handler(async (ctx) => {
    return handleRedirectOrFetch(
      () => {
        return handleIsUserRedirect(!!ctx.context.userId);
      },
      () => {
        return withErrorGuard(ctx, () => getCart(ctx.context.userId!));
      },
    );
  });
