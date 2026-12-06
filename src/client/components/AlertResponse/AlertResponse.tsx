import { Alert, AlertProps } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import { ReactNode } from "react";

type AlertResponseProps = Omit<
  AlertProps,
  "title" | "icon" | "color" | "variant" | "children"
> & {
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "danger";
  icon?: ReactNode;
  show: boolean;
};

export default function AlertResponse({
  title,
  message,
  type = "info",
  icon = <IconInfoCircle />,
  show,
  ...rest
}: AlertResponseProps) {
  const variants = {
    info: {
      color: "indigo",
    },
    success: {
      color: "teal",
    },
    warning: {
      color: "orange",
    },
    danger: {
      color: "pink",
    },
  } as const;
  return (
    show && (
      <Alert
        color={variants[type].color}
        variant="light"
        icon={icon}
        title={title}
        {...rest}
      >
        {message}
      </Alert>
    )
  );
}
