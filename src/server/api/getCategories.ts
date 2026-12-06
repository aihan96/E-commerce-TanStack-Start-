import { createServerFn } from "@tanstack/react-start";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { getAllCategories } from "../services/category.service";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "../utils/routeGuards";
import { withErrorGuard } from "../utils/validationResponse";

export const getCategoriesServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async (ctx) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(ctx.context.isAdmin),
      () => withErrorGuard(ctx, () => getAllCategories()),
    );
  });
