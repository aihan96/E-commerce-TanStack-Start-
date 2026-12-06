import { AnyRedirect, redirect } from "@tanstack/react-router";

export const handleIsAdminRedirect = (isAdmin: boolean) => {
  if (!isAdmin) {
    return redirect({
      to: "/admin/login",
      statusCode: 302,
    }) as AnyRedirect;
  }
};

export const handleIsUserRedirect = (isUser: boolean, forceRedirect = true) => {
  if (!isUser && forceRedirect) {
    return redirect({
      to: "/login",
      statusCode: 302,
    }) as AnyRedirect;
  }
};

export const handleRedirectOrFetch = async (
  redirectFn: () => AnyRedirect | undefined,
  serviceCbFn: () => Promise<any>,
) => {
  const redirectResult = redirectFn();
  if (redirectResult) return redirectResult;
  const res = await serviceCbFn();
  return res;
};
