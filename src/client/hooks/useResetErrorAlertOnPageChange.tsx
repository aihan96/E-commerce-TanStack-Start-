import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useErrorAlertContext } from "../context/errorAlertContext";

export default function useResetErrorAlertOnPageChange() {
  const location = useLocation();
  const { errorAlerts, setErrorAlerts } = useErrorAlertContext();

  useEffect(() => {
    !!errorAlerts.length && setErrorAlerts([]);
  }, [location.pathname]);

  return { errorAlerts };
}
