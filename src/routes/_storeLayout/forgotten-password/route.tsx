import {
  Button,
  Container,
  Grid,
  Paper,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { useState } from "react";
import AlertResponse from "~/client/components/AlertResponse/AlertResponse";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import { useMutation } from "~/client/hooks/useMutation";
import useValidate from "~/client/hooks/useValidate";
import { userForgottenPasswordValidationRules } from "~/client/validations/userForgottenPasswordValidations";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { userForgottenPassword } from "~/server/services/user.service";
import { IUserForgottenPasswordResponse } from "~/server/types/common";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import {
  UserForgottenPassword,
  validateUserForgottenPassword,
} from "~/server/validations/userForgottenPassword";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/forgotten-password")({
  component: RouteComponent,
  head: () => ({
    meta: seo({
      title: "Forgot password | TanStack Commerce",
      description:
        "Request a password reset email to regain access to your TanStack Commerce account.",
    }),
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const [data, setData] = useState<UserForgottenPassword>({
    email: "",
  });
  const [sendForgottenPasswordEmail, setSendForgottenPasswordEmail] =
    useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const { values, isValid, setBlur, shouldShowError, handleChange } =
    useValidate(data, setData, userForgottenPasswordValidationRules);

  const { mutate: forgottenPasswordMutation } = useMutation<
    { data: { formData: typeof data; captchaToken: string } },
    IUserForgottenPasswordResponse
  >({
    fn: (vars) => withThrowGuard(vars, forgottenPasswordSubmitServerFn),
    onSuccess: async () => {
      setSendForgottenPasswordEmail(true);
    },
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!isValid || !captchaToken) return;
    const token = captchaToken;
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    await forgottenPasswordMutation({
      data: { formData: values, captchaToken: token },
    });
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">{m.forgottenPassword()}</Title>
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
          {!sendForgottenPasswordEmail && (
            <TurnstileCaptcha
              key={captchaKey}
              action="forgot-password"
              onTokenChange={setCaptchaToken}
            />
          )}
          <Grid mt="xl">
            {!sendForgottenPasswordEmail && (
              <Grid.Col span={{ base: 12, xs: 6 }}>
                <Button
                  type="submit"
                  fullWidth
                  disabled={!isValid || !captchaToken}
                >
                  {m.submit()}
                </Button>
              </Grid.Col>
            )}
            <Grid.Col
              span={{
                base: 12,
                xs: !sendForgottenPasswordEmail ? 6 : 12,
              }}
            >
              <Button
                variant="default"
                type="button"
                fullWidth
                onClick={() => navigate({ to: "/login" })}
              >
                {m.cancel()}
              </Button>
            </Grid.Col>
          </Grid>
        </form>
        <AlertResponse
          mt={"xl"}
          type="success"
          show={sendForgottenPasswordEmail}
          title={m.checkYourEmail()}
          message={m["notifications.forgottenPasswordEmailText"]()}
        />
      </Paper>
    </Container>
  );
}

type ForgottenPasswordPayload = {
  formData: UserForgottenPassword;
  captchaToken: string;
};

const forgottenPasswordSubmitServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator(({ formData, captchaToken }: ForgottenPasswordPayload) => ({
    formData: schemaValidationResponse<typeof formData>(
      validateUserForgottenPassword(formData),
    ),
    captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "forgot-password",
    );
    if (captchaError) return captchaError;

    const request = getRequest();

    return await withErrorGuard(data.formData, (validData) =>
      userForgottenPassword(request.headers.get("origin")!, validData.email),
    );
  });
