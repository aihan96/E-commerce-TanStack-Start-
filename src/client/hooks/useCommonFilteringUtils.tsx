import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useCallback,
  useMemo,
} from "react";

export type GenericFilterValue = {
  value: string;
  touched: boolean;
  valid: boolean;
};

export type GenericFilterValues = Record<string, GenericFilterValue>;

export default function useCommonFilteringUtils<
  TFilterValues extends GenericFilterValues,
>({
  filterValues,
  setFilterValues,
}: {
  filterValues: TFilterValues;
  setFilterValues: Dispatch<SetStateAction<TFilterValues>>;
}) {
  const setValues = (
    name: keyof TFilterValues,
    value: string,
    validation?: (value: string) => boolean,
  ) => {
    setFilterValues((prev) => ({
      ...prev,
      [name]: {
        ...(prev[name] as GenericFilterValue),
        value,
        touched: true,
        valid: validation ? validation(value) : false,
      },
    }));
  };

  const handleFilterSearchChange = useCallback(
    (
      e: ChangeEvent<HTMLInputElement>,
      name: keyof TFilterValues,
      validation?: (value: string) => boolean,
    ) => {
      const { value } = e.target;

      setValues(name, value, validation);
    },
    [setFilterValues],
  );
  const handleFilterSelectChange = useCallback(
    (
      value: string,
      name: keyof TFilterValues,
      validation?: (value: string) => boolean,
    ) => {
      setValues(name, value, validation);
    },
    [setFilterValues],
  );

  const disabledStatusApplyFilter = useMemo(() => {
    return !Object.values(filterValues).every(
      (filter) => filter.valid === true,
    );
  }, [filterValues]);

  const isAllValuesEmpty = useMemo(() => {
    return Object.values(filterValues).every((filter) => filter.value === "");
  }, [filterValues]);

  return {
    isAllValuesEmpty,
    disabledStatusApplyFilter,
    handleFilterSelectChange,
    handleFilterSearchChange,
  };
}
