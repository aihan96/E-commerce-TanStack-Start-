// src/start.ts
import { createStart } from "@tanstack/react-start";
import { loggingMiddleware } from "./middlewares/loggingMiddleware";

export const startInstance = createStart(() => {
  return {
    functionMiddleware: [loggingMiddleware],
  };
});
