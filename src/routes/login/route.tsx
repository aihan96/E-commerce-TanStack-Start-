import {
  Button,
  Container,
  Group,
  Paper,
  PasswordInput,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import { useMutation } from "~/client/hooks/useMutation";
import useValidate from "~/client/hooks/useValidate";
import StoreLayout from "~/client/layouts/storeLayout/StoreLayout";
import { userLoginValidationRules } from "~/client/validations/userLoginValidations";
import { InputCredentials } from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { userSignIn } from "~/server/services/user.service";
import { IUserSignInResponse } from "~/server/types/common";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import { validateLogin } from "~/server/validations/loginValidations";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/login")({
  component: () => (
    <StoreLayout hideUserContext>
      <RouteComponent />
    </StoreLayout>
  ),
  head: () => ({
    meta: seo({
      title: "Sign in | TanStack Commerce",
      description:
        "Sign in to your TanStack Commerce account to manage your profile and orders.",
    }),
  }),
});

function RouteComponent() {
  const router = useRouter();
  const [user, setUser] = useState<InputCredentials>({
    email: "",
    password: "",
  });
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const { values, isValid, setBlur, shouldShowError, handleChange } =
    useValidate(user, setUser, userLoginValidationRules);

  const { mutate: loginMutation } = useMutation<
    { data: LoginPayload },
    IUserSignInResponse
  >({
    fn: (vars) => withThrowGuard(vars, loginSubmitServerFn),
    onSuccess: async () => {
      router.navigate({ to: "/" });
    },
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!isValid || !captchaToken) return;
    const token = captchaToken;
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    await loginMutation({
      data: { credentials: values, captchaToken: token },
    });
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">{m.welcomeBack()}</Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        {m.doNotHaveAnAccountYet()}{" "}
        <Link to={"/register"}>{m.createAccount()}</Link>
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleSubmit}>
          <TextInput
            required
            placeholder="example@mail.com"
            label={m.email()}
            value={values.email}
            onBlur={() => setBlur("email")}
            onChange={(e) => handleChange("email", e.target.value)}
            error={shouldShowError("email")}
          />
          <PasswordInput
            mt="md"
            required
            label={m.password()}
            placeholder={m.password()}
            value={values.password}
            onBlur={() => setBlur("password")}
            onChange={(e) => handleChange("password", e.target.value)}
            error={shouldShowError("password")}
          />
          <Group justify="space-between" mt="lg">
            <Link to={"/forgotten-password"}>{m.forgotPassword()}</Link>
          </Group>
          <TurnstileCaptcha
            key={captchaKey}
            action="user-login"
            onTokenChange={setCaptchaToken}
          />
          <Button
            mt="xl"
            type="submit"
            disabled={!isValid || !captchaToken}
            fullWidth
          >
            {m.signin()}
          </Button>
        </form>
      </Paper>
    </Container>
  );
}

type LoginPayload = {
  credentials: InputCredentials;
  captchaToken: string;
};

const loginSubmitServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator((data: LoginPayload) => ({
    credentials: schemaValidationResponse<typeof data.credentials>(
      validateLogin(data.credentials),
    ),
    captchaToken: data.captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "user-login",
    );
    if (captchaError) return captchaError;
    return await withErrorGuard(data.credentials, (validData) =>
      userSignIn(validData),
    );
  });
