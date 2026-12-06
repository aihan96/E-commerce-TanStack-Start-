import {
  clearCookieSession,
  getCookieSession,
  setCookieSession,
} from "./sessionCookie";

const oneMonth = 2629746;
const SESSION_NAME = "admin__session";
const SESSION_SECRET = process.env.SESSIONS_SECRET!;
const secure = process.env.NODE_ENV === "production";

export type AdminSession = {
  userId: string;
  isAdmin: boolean;
};

const isAdminSession = (value: unknown): value is AdminSession =>
  typeof value === "object" &&
  value !== null &&
  "userId" in value &&
  typeof value.userId === "string" &&
  "isAdmin" in value &&
  typeof value.isAdmin === "boolean";

const setAdminCookie = async (userId: string) => {
  setCookieSession(
    SESSION_NAME,
    { isAdmin: true, userId },
    SESSION_SECRET,
    { maxAge: oneMonth, secure },
  );
};

const getAdminSession = async () =>
  getCookieSession(SESSION_NAME, SESSION_SECRET, isAdminSession);

const clearAdminSession = async () => {
  clearCookieSession(SESSION_NAME, secure);
  return { isSuccess: true };
};

export { getAdminSession, setAdminCookie, clearAdminSession };
