import {
  clearCookieSession,
  getCookieSession,
  setCookieSession,
} from "./sessionCookie";

const oneMonth = 2629746;
const SESSION_NAME = "user__session";
const SESSION_SECRET = process.env.SESSIONS_SECRET!;
const secure = process.env.NODE_ENV === "production";

export type UserSession = {
  userId: string;
};

const isUserSession = (value: unknown): value is UserSession =>
  typeof value === "object" &&
  value !== null &&
  "userId" in value &&
  typeof value.userId === "string";

const setUserCookie = async (userId: string) => {
  setCookieSession(SESSION_NAME, { userId }, SESSION_SECRET, {
    maxAge: oneMonth,
    secure,
  });
};

const getUserSession = async () =>
  getCookieSession(SESSION_NAME, SESSION_SECRET, isUserSession);

const clearUserSession = async () => {
  clearCookieSession(SESSION_NAME, secure);
  return { isSuccess: true };
};

export { getUserSession, setUserCookie, clearUserSession };
