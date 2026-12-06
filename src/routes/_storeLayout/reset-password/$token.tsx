import {
  Button,
  Container,
  Grid,
  Paper,
  PasswordInput,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import AlertResponse from "~/client/components/AlertResponse/AlertResponse";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import { useMutation } from "~/client/hooks/useMutation";
import useValidate from "~/client/hooks/useValidate";
import { resetPasswordValidationRules } from "~/client/validations/resetPasswordValidations";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { userResetPassword } from "~/server/services/user.service";
import { IUserResetPasswordResponse } from "~/server/types/common";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import {
  UserResetPassword,
  validateUserResetPassword,
} from "~/server/validations/userResetPasswordValdations";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/reset-password/$token")({
  component: RouteComponent,
  head: () => ({
    meta: seo({
      title: "Reset password | TanStack Commerce",
      description: "Set a new password for your TanStack Commerce account.",
    }),
  }),
});

function RouteComponent() {
  const { useParams } = Route;
  const { token } = useParams();
  const navigate = useNavigate();
  const [isPasswordSuccess, setIsPasswordSuccess] = useState(false);
  const [user, setUser] = useState<Omit<UserResetPassword, "token">>({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const { values, isValid, setBlur, shouldShowError, handleChange } =
    useValidate(user, setUser, resetPasswordValidationRules);

  const { mutate: resetPasswordMutation } = useMutation<
    { data: { userData: UserResetPassword; captchaToken: string } },
    IUserResetPasswordResponse
  >({
    fn: (vars) => withThrowGuard(vars, resetPasswordSubmitServerFn),
    onSuccess: async () => {
      setIsPasswordSuccess(true);
    },
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!isValid || !captchaToken) return;
    const verificationToken = captchaToken;
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    await resetPasswordMutation({
      data: {
        userData: { ...values, token },
        captchaToken: verificationToken,
      },
    });
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">{m.passwordReset()}</Title>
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
          <PasswordInput
            mt="md"
            required
            label={m.confirmPassword()}
            placeholder={m.confirmPassword()}
            value={values.confirmPassword}
            onBlur={() => setBlur("confirmPassword")}
            onChange={(e) => handleChange("confirmPassword", e.target.value)}
            error={shouldShowError("confirmPassword")}
          />
          {!isPasswordSuccess && (
            <TurnstileCaptcha
              key={captchaKey}
              action="reset-password"
              onTokenChange={setCaptchaToken}
            />
          )}
          <Grid mt="xl">
            {!isPasswordSuccess && (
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
                xs: !isPasswordSuccess ? 6 : 12,
              }}
            >
              <Button
                fullWidth
                type="button"
                variant="default"
                onClick={() => navigate({ to: "/login" })}
              >
                {!isPasswordSuccess ? m.cancel() : m.signin()}
              </Button>
            </Grid.Col>
          </Grid>
        </form>
        <AlertResponse
          mt={"xl"}
          type="success"
          show={isPasswordSuccess}
          title={m.passwordResetSuccess()}
          message={m["notifications.resetPasswordSuccessTex"]()}
        />
      </Paper>
    </Container>
  );
}

type ResetPasswordPayload = {
  userData: UserResetPassword;
  captchaToken: string;
};

const resetPasswordSubmitServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator(({ userData, captchaToken }: ResetPasswordPayload) => ({
    userData: schemaValidationResponse<typeof userData>(
      validateUserResetPassword(userData),
    ),
    captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "reset-password",
    );
    if (captchaError) return captchaError;

    return await withErrorGuard(data.userData, (validData) =>
      userResetPassword(validData),
    );
  });
