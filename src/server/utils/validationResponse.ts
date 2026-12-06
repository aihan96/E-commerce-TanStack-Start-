import Joi from "joi";
import { ErrorResponse, ServiceResponse } from "../types/common";
import { createErrorObject } from "./errorObject";

export const isErrorResponse = (data: any): data is ErrorResponse => {
  return typeof data === "object" && data !== null && "isError" in data;
};

export const schemaValidationResponse = <T>(
  validatorResponse: Joi.ValidationResult<T>,
) => {
  const { error, value } = validatorResponse;
  if (error) {
    // setResponseStatus(401);
    const response = {
      // errors: error.details,
      errors: error.details.map((err) =>
        createErrorObject(err.message, err.path, err.type),
      ),
      isError: true,
    };
    return response;
  }
  return value;
};

/**
 * Wraps a service call to skip execution if 'data' already contains errors.
 * @param data - The input (either valid data or a pre-existing error)
 * @param callback - The service function to run if data is valid
 */
export async function withErrorGuard<TInput, TOutput>(
  data: ServiceResponse<TInput>,
  callback: (validData: TInput) => Promise<TOutput>,
): Promise<ServiceResponse<TOutput>> {
  // Type Guard: If isError exists and is true, skip the service call
  if (
    typeof data === "object" &&
    data !== null &&
    "isError" in data &&
    data.isError
  ) {
    return data;
  }

  // Otherwise, data is TInput, so run the service
  return await callback(data as TInput);
}
/** Example usage in a route handler:
 * // const { categoryId, categoryData } = data;
    // return handleRedirectOrFetch(
    //   () => handleIsAdminRedirect(context.isAdmin),
    //   () =>
    //     withErrorGuards(
    //       [categoryId, categoryData],
    //       (validCategoryId, validCategoryData) =>
    //         updateCategory(validCategoryId, validCategoryData),
    //     ),
    // );
 */
export async function withErrorGuards<TInputs extends unknown[], TOutput>(
  data: { [K in keyof TInputs]: ServiceResponse<TInputs[K]> },
  callback: (...validData: TInputs) => Promise<TOutput>,
): Promise<ServiceResponse<TOutput>> {
  for (const item of data) {
    if (
      typeof item === "object" &&
      item !== null &&
      "isError" in item &&
      (item as { isError: boolean }).isError
    ) {
      return item as ServiceResponse<TOutput>;
    }
  }

  return await callback(...(data as unknown as TInputs));
}

/**
 * Executes a service function and automatically throws if the result is an ErrorResponse.
 * @param variables - The data to pass to the service
 * @param serviceFn - The async service function (e.g., adminSignIn)
 * @returns The successful data, or throws an ErrorResponse
 */
export const withThrowGuard = async <TVariables, TResult>(
  variables: TVariables,
  serviceFn: (args: TVariables) => Promise<TResult | ErrorResponse>,
): Promise<TResult> => {
  const result = await serviceFn(variables);

  if (isErrorResponse(result)) {
    throw result; // Jumps to the catch block of useMutation
  }

  return result as TResult;
};

export const serviceValidationResponse = async <T, D, E = ErrorResponse>(
  data: D | E,
  serviceCbFn: (data: D) => Promise<T>,
) => {
  if (typeof data === "object" && data !== null && "isError" in data)
    return data as E;

  const result = await serviceCbFn(data as D);
  return result;
};
