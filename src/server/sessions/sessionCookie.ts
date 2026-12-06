import { createHmac, timingSafeEqual } from "node:crypto";
import { getCookie, setCookie } from "@tanstack/react-start/server";

type SessionCookieOptions = {
  maxAge: number;
  secure: boolean;
};

type CookieSession<T> = {
  data: T;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const setCookieSession = <T>(
  name: string,
  data: T,
  secret: string,
  options: SessionCookieOptions,
) => {
  const payload = Buffer.from(
    JSON.stringify({
      data,
      expiresAt: Date.now() + options.maxAge * 1000,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  setCookie(name, `${payload}.${signature}`, {
    ...options,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
};

export const getCookieSession = <T>(
  name: string,
  secret: string,
  validateData: (value: unknown) => value is T,
): CookieSession<T> | undefined => {
  const cookie = getCookie(name);
  if (!cookie) return undefined;

  const separator = cookie.lastIndexOf(".");
  if (separator <= 0) return undefined;

  const payload = cookie.slice(0, separator);
  const signature = Buffer.from(cookie.slice(separator + 1), "base64url");
  const expectedSignature = createHmac("sha256", secret)
    .update(payload)
    .digest();

  if (
    signature.length !== expectedSignature.length ||
    !timingSafeEqual(signature, expectedSignature)
  ) {
    return undefined;
  }

  let envelope: unknown;
  try {
    envelope = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }

  if (
    !isRecord(envelope) ||
    typeof envelope.expiresAt !== "number" ||
    !Number.isSafeInteger(envelope.expiresAt) ||
    envelope.expiresAt <= Date.now() ||
    !validateData(envelope.data)
  ) {
    return undefined;
  }

  return { data: envelope.data };
};

export const clearCookieSession = (name: string, secure: boolean) => {
  setCookie(name, "", {
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
  });
};
