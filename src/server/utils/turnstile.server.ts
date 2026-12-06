import { ErrorResponse } from "~/server/types/common";
import { generalInternalServerError } from "./errorObject.server";

const invalidCaptcha = () => generalInternalServerError("CAPTCHA", 400);
const unavailableCaptcha = () =>
  generalInternalServerError("CAPTCHASVC", 503);

export const verifyTurnstileToken = async (
  token: unknown,
  expectedAction: string,
): Promise<ErrorResponse | null> => {
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return invalidCaptcha();
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("TURNSTILE_SECRET_KEY is not configured.");
    return unavailableCaptcha();
  }

  let response: Response;
  try {
    response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(5000),
      },
    );
  } catch (error) {
    console.error("Turnstile verification request failed.", error);
    return unavailableCaptcha();
  }

  if (!response.ok) {
    console.error(
      `Turnstile verification returned HTTP ${response.status}.`,
    );
    return unavailableCaptcha();
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch (error) {
    console.error("Turnstile verification returned invalid JSON.", error);
    return unavailableCaptcha();
  }

  if (typeof result !== "object" || result === null || !("success" in result)) {
    console.error("Turnstile verification returned an invalid response.");
    return unavailableCaptcha();
  }
  if (result.success !== true || !("action" in result)) {
    return invalidCaptcha();
  }
  if (result.action !== expectedAction) return invalidCaptcha();

  return null;
};
