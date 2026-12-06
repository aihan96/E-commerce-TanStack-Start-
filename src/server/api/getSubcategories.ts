import { createServerFn } from "@tanstack/react-start";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { getAllSubcategories } from "~/server/services/subcategory.service";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import { withErrorGuard } from "~/server/utils/validationResponse";

export const getSubcategoriesServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .handler(async (ctx) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(ctx.context.isAdmin),
      () => withErrorGuard(ctx, () => getAllSubcategories()),
    );
  });
