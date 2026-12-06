import {
  Button,
  Container,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { CountryCode } from "libphonenumber-js";
import { useState } from "react";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import usePhoneInput from "~/client/hooks/usePhoneInput";
import useValidate from "~/client/hooks/useValidate";
import StoreLayout from "~/client/layouts/storeLayout/StoreLayout";
import { userRegisterValidationRules } from "~/client/validations/userRegisterValidations";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { userSignUp } from "~/server/services/user.service";
import { IUserSignUpResponse } from "~/server/types/common";
import { getValidatedCountryCode } from "~/server/utils/countryCode";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { verifyTurnstileToken } from "~/server/utils/turnstile.server";
import {
  UserRegister,
  validateUserRegister,
} from "~/server/validations/userRegisterValidations";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/register")({
  component: () => (
    <StoreLayout hideUserContext>
      <RouteComponent />
    </StoreLayout>
  ),
  ssr: false,
  head: () => ({
    meta: seo({
      title: "Create an account | TanStack Commerce",
      description:
        "Create a TanStack Commerce account to shop, manage your profile, and review orders.",
    }),
  }),
});

function RouteComponent() {
  const { showSuccessNotification } = useCommonNotifications();
  const [isRegisterSuccess, setIsRegisterSuccess] = useState(false);

  const [user, setUser] = useState<UserRegister>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);

  const { values, isValid, setBlur, shouldShowError, handleChange } =
    useValidate(user, setUser, userRegisterValidationRules);

  const { selectedCountryCode, renderPhoneInput } = usePhoneInput({
    renderTextInput: () => (
      <TextInput
        required
        w={"100%"}
        placeholder={m.yourPhoneNumber()}
        value={values.phone}
        onBlur={() => setBlur("phone")}
        onChange={(e) => handleChange("phone", e.target.value)}
        error={shouldShowError("phone")}
      />
    ),
  });

  const { mutate: registerMutation } = useMutation<
    { data: RegisterPayload },
    IUserSignUpResponse
  >({
    fn: (vars) => withThrowGuard(vars, registerSubmitServerFn),
    onSuccess: async () => {
      setIsRegisterSuccess(true);
      showSuccessNotification(
        m.emailConfirmation(),
        m["notifications.emailConfirmationText"](),
      );
    },
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!isValid || isRegisterSuccess || !captchaToken) return;
    const token = captchaToken;
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    await registerMutation({
      data: {
        user: values,
        countryCode: selectedCountryCode,
        captchaToken: token,
      },
    });
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">{m.welcomeBack()}</Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        {m.alreadyHaveAnAccount()} <Link to={"/login"}>{m.signin()}</Link>
      </Text>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleSubmit}>
          <TextInput
            required
            label={m.firstName()}
            placeholder={m.yourFirstName()}
            value={values.firstName}
            onBlur={() => setBlur("firstName")}
            onChange={(e) => handleChange("firstName", e.target.value)}
            error={shouldShowError("firstName")}
          />
          <TextInput
            mt="md"
            required
            label={m.lastName()}
            placeholder={m.yourLastName()}
            value={values.lastName}
            onBlur={() => setBlur("lastName")}
            onChange={(e) => handleChange("lastName", e.target.value)}
            error={shouldShowError("lastName")}
          />

          <TextInput
            mt="md"
            required
            placeholder="example@mail.com"
            label={m.email()}
            value={values.email}
            onBlur={() => setBlur("email")}
            onChange={(e) => handleChange("email", e.target.value)}
            error={shouldShowError("email")}
          />
          <Stack gap={0} mt={"md"}>
            {renderPhoneInput()}
          </Stack>
          <PasswordInput
            mt="xs"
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
          {!isRegisterSuccess && (
            <TurnstileCaptcha
              key={captchaKey}
              action="register"
              onTokenChange={setCaptchaToken}
            />
          )}
          <Button
            mt="xl"
            type="submit"
            fullWidth
            disabled={!isValid || isRegisterSuccess || !captchaToken}
          >
            {m.signup()}
          </Button>
        </form>
      </Paper>
    </Container>
  );
}

type RegisterPayload = {
  user: UserRegister;
  countryCode: CountryCode;
  captchaToken: string;
};

const registerSubmitServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator(({ user, countryCode, captchaToken }: RegisterPayload) => ({
    user: schemaValidationResponse<typeof user>(
      validateUserRegister(user, getValidatedCountryCode(countryCode)),
    ),
    captchaToken,
  }))
  .handler(async ({ data }) => {
    const captchaError = await verifyTurnstileToken(
      data.captchaToken,
      "register",
    );
    if (captchaError) return captchaError;

    const request = getRequest();
    return await withErrorGuard(data.user, (validData) =>
      userSignUp(validData, request.headers.get("origin")!),
    );
  });
