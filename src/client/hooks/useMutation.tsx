import { useRouter } from "@tanstack/react-router";
import { ValidationErrorItem } from "joi";
import { useCallback, useState } from "react";
import { useErrorAlertContext } from "~/client/context/errorAlertContext";
import { ValidationErrorItemWithId } from "~/common/types/common";
import { ErrorResponse } from "~/server/types/common";
import { isErrorResponse } from "~/server/utils/validationResponse";
import { useLoadingContext } from "../context/loadingContext";

export function useMutation<
  TVariables,
  TResult, // This represents the raw return (Success | ErrorResponse)
  TData = TResult extends ErrorResponse ? never : TResult, // This will be our "Clean" data
>(opts: {
  fn: (variables: TVariables) => Promise<TResult>;
  onSuccess?: (ctx: { data: TData }) => void | Promise<void>;
}) {
  const router = useRouter();
  const [variables, setVariables] = useState<TVariables>();
  const [error, setError] = useState<TResult>();
  const [data, setData] = useState<TData>();
  const [status, setStatus] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");
  const { setErrorAlerts } = useErrorAlertContext();
  const { setLoading } = useLoadingContext();
  const handleError = (err: TResult | any) => {
    // reset states
    setStatus("error");
    setError(err);
    // redirect
    if (err.status === 302 && err.options.to) {
      router.navigate({ to: err.options.to });
      return;
    }
    // validation errors
    const errors: ValidationErrorItemWithId[] = err?.errors?.map(
      (error: ValidationErrorItemWithId | ValidationErrorItem) => {
        const id = "id" in error ? error.id : crypto.randomUUID();
        return {
          message: error.message,
          id: id,
        };
      },
    );
    setErrorAlerts(errors ?? []);
  };

  const mutate = useCallback(
    async (variables?: TVariables): Promise<TResult | undefined> => {
      setLoading(true);
      setStatus("pending");
      setVariables(variables);
      try {
        const data = await opts.fn(variables as TVariables);

        if (isErrorResponse(data)) {
          handleError(data);
          return undefined;
        }

        await opts.onSuccess?.({ data: data as unknown as TData });
        setStatus("success");
        setError(undefined);
        setData(data as unknown as TData);
        return data;
      } catch (err: TResult | any) {
        handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [opts.fn, opts.onSuccess],
  );

  return {
    status,
    variables,
    mutate,
    error,
    data,
  };
}
