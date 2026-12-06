import { Alert } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { ValidationErrorItemWithId } from "~/common/types/common";
import { dynamicKey, MessageKey } from "~/common/localization/messages";

export default function BackendResponseErrorAlert({
  feedbacks,
}: {
  feedbacks: ValidationErrorItemWithId[];
}) {
  const [alerts, setAlerts] = useState<ValidationErrorItemWithId[]>([]);

  useEffect(() => {
    setAlerts(feedbacks);
  }, [feedbacks]);

  return (
    <>
      {alerts
        .filter((alert) => alert !== undefined)
        .map((alert) => {
          const message = `errorCodes.${alert.message}` as MessageKey;
          return (
            <Alert
              mt="xl"
              key={alert.id}
              variant="filled"
              color="red"
              withCloseButton
              // title={t("error")}
              title={"error"}
              onClose={() =>
                setAlerts((prev) => prev.filter((al) => al.id !== alert.id))
              }
              icon={<IconInfoCircle />}
            >
              {dynamicKey(message)}
            </Alert>
          );
        })}
    </>
  );
}
