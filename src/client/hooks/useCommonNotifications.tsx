import { notifications } from "@mantine/notifications";
import { m } from "~/paraglide/messages";

export default function useCommonNotifications() {
  const showSuccessNotification = (
    title?: string,
    message?: string,
    autoClose: number | false = 4000,
  ) => {
    notifications.show({
      autoClose: autoClose,
      color: "teal",
      withBorder: true,
      position: "top-right",
      title: title || m.done(),
      message: message || m.completedAction(),
    });
  };
  return { showSuccessNotification };
}
