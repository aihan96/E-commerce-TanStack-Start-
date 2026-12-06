import { createMiddleware } from "@tanstack/react-start";
import { getAdminSession } from "~/server/sessions/adminSession";

export const isAdminMiddleware = createMiddleware({
  type: "function",
}).server(async (ctx) => {
  const adminSession = await getAdminSession();
  return ctx.next({
    context: {
      isAdmin: !!adminSession?.data.isAdmin,
      userId: adminSession?.data.userId,
    },
  });
});
