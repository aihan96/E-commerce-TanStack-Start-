import {
  Button,
  Container,
  Paper,
  PasswordInput,
  TextInput,
} from "@mantine/core";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import BackendResponseErrorAlert from "~/client/components/BackendResponseErrorAlert/BackendResponseErrorAlert";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import { useErrorAlertContext } from "~/client/context/errorAlertContext";
import { useMutation } from "~/client/hooks/useMutation";
import useValidate from "~/client/hooks/useValidate";
import { userLoginValidationRules } from "~/client/validations/userLoginValidations";
import { InputCredentials } from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { adminSignIn } from "~/server/services/admin.service";
import { IAdminSigninResponse } from "~/server/types/common";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import { validateLogin } from "../../server/validations/loginValidations";

function RouteComponent() {
  const router = useRouter();
  const { errorAlerts, setErrorAlerts } = useErrorAlertContext();

  const [user, setUser] = useState<InputCredentials>({
    email: "",
    password: "",
  });
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const { values, isValid, setBlur, shouldShowError, handleChange } =
    useValidate(user, setUser, userLoginValidationRules);

  const { mutate: loginMutation } = useMutation<
    { data: AdminLoginPayload },
    IAdminSigninResponse
  >({
    fn: (vars) => withThrowGuard(vars, loginSubmitServerFn),
    onSuccess: async () => {
      await router.invalidate();
      router.navigate({ to: "/admin/dashboard" });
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

  useEffect(() => {
    return () => setErrorAlerts([]);
  }, []);

  return (
    <Container size={460} mt={"25vh"}>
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
          <TurnstileCaptcha
            key={captchaKey}
            action="admin-login"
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
        {/* admin login is not going to be in the main admin layout */}
        <BackendResponseErrorAlert feedbacks={errorAlerts} />
      </Paper>
    </Container>
  );
}

export const Route = createFileRoute("/admin/login")({
  component: RouteComponent,
});

type AdminLoginPayload = {
  credentials: InputCredentials;
  captchaToken: string;
};

const loginSubmitServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator((data: AdminLoginPayload) => ({
    credentials: schemaValidationResponse<typeof data.credentials>(
      validateLogin(data.credentials),
    ),
    captchaToken: data.captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "admin-login",
    );
    if (captchaError) return captchaError;
    return await withErrorGuard(data.credentials, (validData) =>
      adminSignIn(validData),
    );
  });
