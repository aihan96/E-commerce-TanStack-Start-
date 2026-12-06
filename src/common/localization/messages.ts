import { m } from "~/paraglide/messages";

export type MessageKey = keyof typeof m;

export function dynamicKey(key: MessageKey, params?: Record<string, unknown>) {
  if (key in m) {
    return m[key](params as any);
  }
  return m.missingKeyGenericError();
}
