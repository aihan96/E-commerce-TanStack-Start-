import { ComboboxItem } from "@mantine/core";
import { Dispatch, SetStateAction, useState } from "react";
import {
  FilesWithProps,
  SelectOptionWithNullValues,
} from "~/common/types/common";

type Values<T> = T;

type ValidationErrorObject<T> = {
  [K in keyof T]?: string;
};

type TouchedValuesObject<T> = {
  [K in keyof T]?: boolean;
};

type FilterredErrors<T> = ValidationErrorObject<T>[];

type CallbackValidationFunction<T> = (
  ...args: any[]
) => boolean | ValidationErrorObject<T>;

function validate<T>(
  validations: CallbackValidationFunction<T>[],
  values: Values<T>,
) {
  const errors = validations
    .map((validation) => validation(values))
    .filter(
      (validation) => typeof validation === "object",
    ) as FilterredErrors<T>;
  return {
    isValid: errors.length === 0,
    errors: errors.reduce((errors, error) => ({ ...errors, ...error }), {}),
  };
}

export default function useValidate<T>(
  values: Values<T>,
  setValues: Dispatch<SetStateAction<Values<T>>>,
  validations: CallbackValidationFunction<T>[],
) {
  const { isValid: initialIsValid, errors: initialErrors } = validate(
    validations,
    values,
  );

  const [isValid, setValid] = useState<boolean>(initialIsValid);
  const [errors, setErrors] = useState<ValidationErrorObject<T>>(initialErrors);
  const [touched, setTouched] = useState<TouchedValuesObject<T>>({});
  const [blurred, setBlurred] = useState<TouchedValuesObject<T>>({});

  const handleChange = (
    name: keyof typeof values,
    value: any,
    // type: "text" | "checkbox" = "text"
  ) => {
    const newValues = {
      ...values,
      [name]: value,
    };
    triggerValidation(newValues, name);
  };

  const handleMultiSelectChange = (
    name: keyof typeof values,
    value: string[],
  ) => {
    const newValues = { ...values, [name]: value };
    triggerValidation(newValues, name);
  };

  const handleSelectChange = (
    name: keyof typeof values,
    option: ComboboxItem | SelectOptionWithNullValues,
  ) => {
    const newValues = { ...values, [name]: option };
    triggerValidation(newValues, name);
  };

  const triggerValidation = (
    newValues: Values<T>,
    name: keyof typeof values,
  ) => {
    setValues(newValues);
    const { isValid, errors } = validate(validations, newValues);
    setValid(isValid);
    setErrors(errors);
    setTouched({ ...touched, [name]: true });
  };

  const handleNumberInput = (
    name: keyof typeof values,
    value: number | string,
  ) => {
    const newValues = { ...values, [name]: value };
    triggerValidation(newValues, name);
  };

  const triggerValidationAfterPatch = (newValues: Values<T>) => {
    setValues(newValues);
    const { isValid, errors } = validate(validations, newValues);
    setValid(isValid);
    setErrors(errors);
    const newTouchedObject = { ...touched };
    Object.keys(newTouchedObject).forEach((key) => {
      newTouchedObject[key as keyof TouchedValuesObject<T>] = true;
    });
    setTouched(newTouchedObject);
  };

  const patchValues = (newValues: Values<T>) => {
    // setValues(newValues);
    triggerValidationAfterPatch(newValues);
  };

  const setFiles = (files: FilesWithProps[], name: string = "files") => {
    setValues({ ...values, files });
    triggerValidation({ ...values, files }, name as keyof typeof values);
  };

  const setBlur = (name: keyof typeof values) => {
    setBlurred({ ...blurred, [name]: true });
  };

  const shouldShowError = (fieldName: keyof typeof values) => {
    return touched[fieldName] && blurred[fieldName] && errors[fieldName];
  };

  const shouldShowErrorWhenTouched = (fieldName: keyof typeof values) => {
    return touched[fieldName] && errors[fieldName];
  };

  return {
    values,
    isValid,
    errors,
    touched,
    setBlur,
    setFiles,
    patchValues,
    handleChange,
    shouldShowError,
    handleNumberInput,
    handleSelectChange,
    handleMultiSelectChange,
    shouldShowErrorWhenTouched
  };
}
