import { useEffect } from "react";
import { ErrorResponse } from "~/server/types/common";
import { isErrorResponse } from "~/server/utils/validationResponse";
import { useErrorAlertContext } from "../context/errorAlertContext";

type SuccessfulResponse<TResult> = Exclude<TResult, ErrorResponse>;

export default function useResponseHandler<TResult>(
  response: TResult,
): SuccessfulResponse<TResult> {
  const { setErrorAlerts } = useErrorAlertContext();

  useEffect(() => {
    if (isErrorResponse(response)) {
      setErrorAlerts(response.errors);
    }
  }, [response]);

  const data = isErrorResponse(response)
    ? Object.fromEntries(
        Object.entries(response).filter(
          ([key]) => key !== "errors" && key !== "isError",
        ),
      )
    : response;

  return data as SuccessfulResponse<TResult>;
}
