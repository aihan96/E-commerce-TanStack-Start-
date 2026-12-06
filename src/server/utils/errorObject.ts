import { ValidationErrorItemWithId } from "~/common/types/common";

// const createErrorId = () => {
//   if (typeof globalThis.crypto?.randomUUID === "function") {
//     return globalThis.crypto.randomUUID();
//   }

//   return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
// };

export const createErrorObject = (
  errorCode: string,
  path: any[] = [],
  type: string = "server_error",
) => {
  return {
    id: crypto.randomUUID(),
    message: errorCode,
    path,
    type,
  } as ValidationErrorItemWithId;
};
