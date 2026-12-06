import { Button, Container } from "@mantine/core";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import AlertResponse from "~/client/components/AlertResponse/AlertResponse";
import { useMutation } from "~/client/hooks/useMutation";
import { Token } from "~/common/types/common";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { activateUser } from "~/server/services/user.service";
import { IUserActivationResponse } from "~/server/types/common";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { validateUserActivation } from "~/server/validations/userActivationValidations";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/_storeLayout/user-activation/$token")({
  component: RouteComponent,
  head: () => ({
    meta: seo({
      title: "Activate account | TanStack Commerce",
      description:
        "Complete email verification to activate your TanStack Commerce account.",
    }),
  }),
});

function RouteComponent() {
  const { useParams } = Route;
  const { token } = useParams();
  const navigate = useNavigate();
  const [activationSuccess, setActivationSuccess] = useState(false);

  const { mutate: userActivationMutation } = useMutation<
    { data: Token },
    IUserActivationResponse
  >({
    fn: (vars) => withThrowGuard(vars, userActivationServerFn),
    onSuccess: async () => {
      setActivationSuccess(true);
    },
  });

  const handleUserActivation = async () => {
    await userActivationMutation({
      data: { token: token },
    });
  };

  useEffect(() => {
    handleUserActivation();
  }, []);

  return activationSuccess ? (
    <Container mt={"xl"}>
      <AlertResponse
        show
        type="success"
        title={m.userActivationCompleted()}
        message={m["notifications.userActivationCompletedText"]()}
      />
      <Button
        fullWidth
        mt={"md"}
        size="xl"
        onClick={() => navigate({ to: "/login" })}
      >
        {m.signin()}
      </Button>
    </Container>
  ) : null;
}

const userActivationServerFn = createServerFn({ method: "POST" })
  .middleware([databaseMiddleware])
  .validator((data: Token) =>
    schemaValidationResponse<typeof data>(validateUserActivation(data.token)),
  )
  .handler(async ({ data }) => {
    return await withErrorGuard(data, (validData) =>
      activateUser(validData.token),
    );
  });
