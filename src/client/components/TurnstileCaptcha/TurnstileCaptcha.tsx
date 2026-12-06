import { Alert, Stack, Text } from "@mantine/core";
import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";
import { m } from "~/paraglide/messages";

type TurnstileCaptchaProps = {
  action: string;
  onTokenChange: (token: string) => void;
};

export default function TurnstileCaptcha({
  action,
  onTokenChange,
}: TurnstileCaptchaProps) {
  const [hasError, setHasError] = useState(false);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    return (
      <Alert color="red" mt="md">
        {m.captchaUnavailable()}
      </Alert>
    );
  }

  return (
    <Stack gap="xs" mt="md">
      <Text size="sm">{m.captchaPrompt()}</Text>
      <Turnstile
        siteKey={siteKey}
        options={{ action }}
        onSuccess={(token) => {
          setHasError(false);
          onTokenChange(token);
        }}
        onExpire={() => onTokenChange("")}
        onError={() => {
          setHasError(true);
          onTokenChange("");
        }}
      />
      {hasError && (
        <Text size="sm" c="red">
          {m.captchaUnavailable()}
        </Text>
      )}
    </Stack>
  );
}
