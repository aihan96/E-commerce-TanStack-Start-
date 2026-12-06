import {
  Dispatch,
  SetStateAction,
  createContext,
  useContext,
  useState,
} from "react";
import { ValidationErrorItemWithId } from "~/common/types/common";

const ErrorAlertContext = createContext<{
  errorAlerts: ValidationErrorItemWithId[];
  setErrorAlerts: Dispatch<SetStateAction<ValidationErrorItemWithId[]>>;
}>({ errorAlerts: [], setErrorAlerts: () => {} });

export const ErrorAlertContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [errorAlerts, setErrorAlerts] = useState<ValidationErrorItemWithId[]>(
    [],
  );

  return (
    <ErrorAlertContext.Provider value={{ errorAlerts, setErrorAlerts }}>
      {children}
    </ErrorAlertContext.Provider>
  );
};

export const useErrorAlertContext = () => useContext(ErrorAlertContext);
