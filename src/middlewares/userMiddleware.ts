import { createMiddleware } from "@tanstack/react-start";
import { getUserSession } from "~/server/sessions/userSession";

export const isUserMiddleware = createMiddleware({
  type: "function",
}).server(async (ctx) => {
  const userSession = await getUserSession();
  return ctx.next({
    context: {
      userId: userSession?.data.userId,
    },
  });
});
