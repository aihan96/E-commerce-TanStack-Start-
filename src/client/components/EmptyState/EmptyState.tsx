import { Image, Stack, Text } from "@mantine/core";
import { useLoadingContext } from "~/client/context/loadingContext";
import { m } from "~/paraglide/messages";

export default function EmptyState() {
  const { loading } = useLoadingContext();
  return loading ? null : (
    <Stack align="center" gap="sm" w="100%">
      <Image
        src="/images/empty_state_illustration_no_text.svg"
        alt=""
        w="100%"
      />
      <Text ta="center">{m.noDataFound()}</Text>
      <Text ta="center">{m.noDataYet()}</Text>
    </Stack>
  );
}
