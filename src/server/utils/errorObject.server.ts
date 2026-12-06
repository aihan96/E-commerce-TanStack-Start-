// Error Object Server Only
import { setResponseStatus } from "@tanstack/react-start/server";
import { ErrorResponse } from "../types/common";
import { createErrorObject } from "./errorObject";

export const generalInternalServerError = <T extends object = {}>(
  errorCode: string,
  statusCode: number,
  fallbackData?: T,
) => {
  setResponseStatus(statusCode);

  return {
    ...(fallbackData ?? {}),
    errors: [createErrorObject(errorCode)],
    isError: true as const,
  } as ErrorResponse & T;
};
