import { useLoadingContext } from "~/client/context/loadingContext";
import { LoadingOverlay } from "@mantine/core";

export default function Spinner() {
  const { loading } = useLoadingContext();

  return loading ? (
    <LoadingOverlay
      visible
      zIndex={1000}
      overlayProps={{ radius: "sm", blur: 2, pos: "fixed" }}
    />
  ) : null;
}
