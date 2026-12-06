import {
  Button,
  Container,
  Group,
  Loader,
  Modal,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useDisclosure } from "@mantine/hooks";
import { CountryCode } from "libphonenumber-js";
import { useEffect, useState } from "react";
import { useUserContext } from "~/client/context/userContext";
import { useUserCartContext } from "~/client/context/userCartContext";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import useLocalCart from "~/client/hooks/useLocalCart";
import usePhoneInput from "~/client/hooks/usePhoneInput";
import useValidate from "~/client/hooks/useValidate";
import {
  userPasswordChangeValidationRules,
  userProfileValidationRules,
} from "~/client/validations/userAccountValidations";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { isUserMiddleware } from "~/middlewares/userMiddleware";
import { m } from "~/paraglide/messages";
import {
  changeUserPassword,
  deleteUserAccount,
  fetchUserData,
  updateUserProfile,
} from "~/server/services/user.service";
import {
  IUserChangePasswordResponse,
  IUserData,
  IUserDeleteAccountResponse,
  IUserProfileUpdateResponse,
} from "~/server/types/common";
import {
  handleIsUserRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { getValidatedCountryCode } from "~/server/utils/countryCode";
import {
  UserPasswordChange,
  UserAccountDeletion,
  UserProfile,
  validateUserAccountDeletion,
  validateUserPasswordChange,
  validateUserProfile,
} from "~/server/validations/userAccountValidations";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/account")({
  ssr: false,
  component: RouteComponent,
  head: () => ({
    meta: seo({
      title: "Account settings | TanStack Commerce",
      description:
        "Manage your TanStack Commerce profile, password, and account settings.",
    }),
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const { user, setUser } = useUserContext();
  const { setUserItems } = useUserCartContext();
  const { resetLocalItems } = useLocalCart();
  const { showSuccessNotification } = useCommonNotifications();
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] =
    useDisclosure(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [profile, setProfile] = useState<UserProfile>({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [passwordChange, setPasswordChange] = useState<UserPasswordChange>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isUserLoaded, setIsUserLoaded] = useState(false);
  const [hasPasswordInput, setHasPasswordInput] = useState(false);

  const {
    values: profileValues,
    isValid: isProfileValid,
    setBlur: setProfileBlur,
    patchValues: patchProfileValues,
    shouldShowError: shouldShowProfileError,
    handleChange: handleProfileChange,
  } = useValidate(profile, setProfile, userProfileValidationRules);

  const {
    values: passwordValues,
    isValid: isPasswordValid,
    setBlur: setPasswordBlur,
    shouldShowError: shouldShowPasswordError,
    handleChange: handlePasswordChange,
  } = useValidate(
    passwordChange,
    setPasswordChange,
    userPasswordChangeValidationRules,
  );

  const { selectedCountryCode, renderPhoneInput } = usePhoneInput({
    renderTextInput: () => (
      <TextInput
        required
        w="100%"
        placeholder={m.yourPhoneNumber()}
        value={profileValues.phone}
        onBlur={() => setProfileBlur("phone")}
        onChange={(event) =>
          handleProfileChange("phone", event.currentTarget.value)
        }
        error={shouldShowProfileError("phone")}
      />
    ),
  });

  const {
    mutate: getUserMutation,
    status: userLoadStatus,
  } = useMutation<undefined, IUserData>({
    fn: () => withThrowGuard(undefined, getAccountUserServerFn),
    onSuccess: async ({ data }) => {
      if (!data.user) {
        navigate({ to: "/login" });
        return;
      }
      setUser(data.user);
      patchProfileValues({
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        phone: data.user.phone,
      });
      setIsUserLoaded(true);
    },
  });

  const { mutate: updateProfileMutation } = useMutation<
    { data: { profile: UserProfile; countryCode: CountryCode } },
    IUserProfileUpdateResponse
  >({
    fn: (vars) => withThrowGuard(vars, updateUserProfileServerFn),
    onSuccess: async () => {
      showSuccessNotification(m.accountSettings(), m.completedAction());
      await getUserMutation();
    },
  });

  const { mutate: changePasswordMutation } = useMutation<
    { data: UserPasswordChange },
    IUserChangePasswordResponse
  >({
    fn: (vars) => withThrowGuard(vars, changeUserPasswordServerFn),
    onSuccess: async () => {
      setPasswordChange({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setHasPasswordInput(false);
      showSuccessNotification(m.changePassword(), m.passwordChanged());
    },
  });

  const {
    mutate: deleteAccountMutation,
    status: deleteAccountStatus,
  } = useMutation<{ data: UserAccountDeletion }, IUserDeleteAccountResponse>({
    fn: (vars) => withThrowGuard(vars, deleteAccountServerFn),
    onSuccess: async () => {
      setUser(null);
      setUserItems([]);
      resetLocalItems();
      setDeletePassword("");
      closeDeleteModal();
      showSuccessNotification(
        m.accountDeleted(),
        m.accountDeletedDescription(),
      );
      await navigate({ to: "/" });
    },
  });

  useEffect(() => {
    getUserMutation();
  }, []);

  const handleProfileSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();
    if (!isProfileValid || !isUserLoaded) return;
    await updateProfileMutation({
      data: { profile: profileValues, countryCode: selectedCountryCode },
    });
  };

  const handlePasswordSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();
    if (!isPasswordValid || !hasPasswordInput || !isUserLoaded) return;
    await changePasswordMutation({ data: passwordValues });
  };

  const handleDeleteAccountSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();
    if (!deletePassword) return;
    await deleteAccountMutation({
      data: { currentPassword: deletePassword },
    });
  };

  const handleDeleteModalClose = () => {
    if (deleteAccountStatus === "pending") return;
    setDeletePassword("");
    closeDeleteModal();
  };

  if (!isUserLoaded) {
    if (userLoadStatus === "error") {
      return (
        <Container size={700} my="xl">
          <Text ta="center">{m.accountLoadFailed()}</Text>
        </Container>
      );
    }

    return (
      <Container size={700} my="xl">
        <Loader />
      </Container>
    );
  }

  return (
    <Container size={700} my="xl">
      <Title ta="center" mb="xl">
        {m.accountSettings()}
      </Title>
      <Stack>
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <Title order={2} mb="md">
            {m.profile()}
          </Title>
          <form onSubmit={handleProfileSubmit}>
            <TextInput
              label={m.firstName()}
              placeholder={m.yourFirstName()}
              required
              value={profileValues.firstName}
              onBlur={() => setProfileBlur("firstName")}
              onChange={(event) =>
                handleProfileChange("firstName", event.currentTarget.value)
              }
              error={shouldShowProfileError("firstName")}
            />
            <TextInput
              mt="md"
              label={m.lastName()}
              placeholder={m.yourLastName()}
              required
              value={profileValues.lastName}
              onBlur={() => setProfileBlur("lastName")}
              onChange={(event) =>
                handleProfileChange("lastName", event.currentTarget.value)
              }
              error={shouldShowProfileError("lastName")}
            />
            <TextInput
              mt="md"
              label={m.email()}
              value={user?.email ?? ""}
              readOnly
            />
            <Stack gap={0} mt="md">
              {renderPhoneInput()}
            </Stack>
            <Button mt="xl" type="submit" disabled={!isProfileValid} fullWidth>
              {m.update()}
            </Button>
          </form>
        </Paper>
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <Title order={2} mb="md">
            {m.changePassword()}
          </Title>
          <form onSubmit={handlePasswordSubmit}>
            <PasswordInput
              label={m.currentPassword()}
              placeholder={m.currentPassword()}
              required
              value={passwordValues.currentPassword}
              onBlur={() => setPasswordBlur("currentPassword")}
              onChange={(event) => {
                setHasPasswordInput(true);
                handlePasswordChange(
                  "currentPassword",
                  event.currentTarget.value,
                );
              }}
              error={shouldShowPasswordError("currentPassword")}
            />
            <PasswordInput
              mt="md"
              label={m.newPassword()}
              placeholder={m.newPassword()}
              required
              value={passwordValues.newPassword}
              onBlur={() => setPasswordBlur("newPassword")}
              onChange={(event) => {
                setHasPasswordInput(true);
                handlePasswordChange("newPassword", event.currentTarget.value);
              }}
              error={shouldShowPasswordError("newPassword")}
            />
            <PasswordInput
              mt="md"
              label={m.confirmPassword()}
              placeholder={m.confirmPassword()}
              required
              value={passwordValues.confirmPassword}
              onBlur={() => setPasswordBlur("confirmPassword")}
              onChange={(event) => {
                setHasPasswordInput(true);
                handlePasswordChange(
                  "confirmPassword",
                  event.currentTarget.value,
                );
              }}
              error={shouldShowPasswordError("confirmPassword")}
            />
            <Button
              mt="xl"
              type="submit"
              disabled={!isPasswordValid || !hasPasswordInput}
              fullWidth
            >
              {m.changePassword()}
            </Button>
          </form>
        </Paper>
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <Title order={2} mb="md">
            {m.deleteMyAccount()}
          </Title>
          <Text mb="md">{m.accountDeletionWarning()}</Text>
          <Button color="red" variant="outline" onClick={openDeleteModal}>
            {m.deleteMyAccount()}
          </Button>
        </Paper>
      </Stack>
      <Modal
        opened={deleteModalOpened}
        onClose={handleDeleteModalClose}
        title={m.deleteMyAccount()}
        centered
        closeOnClickOutside={deleteAccountStatus !== "pending"}
        closeOnEscape={deleteAccountStatus !== "pending"}
      >
        <form onSubmit={handleDeleteAccountSubmit}>
          <Text mb="md">{m.accountDeletionWarning()}</Text>
          <PasswordInput
            label={m.currentPassword()}
            placeholder={m.currentPassword()}
            autoComplete="current-password"
            required
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.currentTarget.value)}
          />
          <Group justify="flex-end" mt="lg">
            <Button
              type="button"
              variant="default"
              onClick={handleDeleteModalClose}
              disabled={deleteAccountStatus === "pending"}
            >
              {m.cancel()}
            </Button>
            <Button
              type="submit"
              color="red"
              loading={deleteAccountStatus === "pending"}
              disabled={!deletePassword}
            >
              {m.deleteMyAccount()}
            </Button>
          </Group>
        </form>
      </Modal>
    </Container>
  );
}

type ProfileUpdatePayload = {
  profile: UserProfile;
  countryCode: CountryCode;
};

const getAccountUserServerFn = createServerFn({ method: "GET" })
  .middleware([isUserMiddleware, databaseMiddleware])
  .handler(async (ctx) =>
    handleRedirectOrFetch(
      () => handleIsUserRedirect(!!ctx.context.userId),
      () => withErrorGuard(ctx, () => fetchUserData(ctx.context.userId!)),
    ),
  );

const updateUserProfileServerFn = createServerFn({ method: "POST" })
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator(({ profile, countryCode }: ProfileUpdatePayload) => ({
    profile: schemaValidationResponse<typeof profile>(
      validateUserProfile(profile, getValidatedCountryCode(countryCode)),
    ),
  }))
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data.profile, (validProfile) =>
          updateUserProfile(context.userId!, validProfile),
        ),
    ),
  );

const changeUserPasswordServerFn = createServerFn({ method: "POST" })
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator((data: UserPasswordChange) =>
    schemaValidationResponse<typeof data>(
      validateUserPasswordChange(data),
    ),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsUserRedirect(!!context.userId),
      () =>
        withErrorGuard(data, (validData) =>
          changeUserPassword(context.userId!, validData),
        ),
    ),
  );

const deleteAccountServerFn = createServerFn({ method: "POST" })
  .middleware([isUserMiddleware, databaseMiddleware])
  .validator((data: UserAccountDeletion) =>
    schemaValidationResponse<typeof data>(
        validateUserAccountDeletion(data),
    ),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
        () => handleIsUserRedirect(!!context.userId),
        () =>
          withErrorGuard(data, (validData) =>
            deleteUserAccount(context.userId!, validData),
          ),
    ),
  );
