import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrEditSubcategory from "~/client/hooks/useCreateOrEditSubcategory";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { createSubcategory } from "~/server/services/subcategory.service";
import {
  ISubcategoryCreationResponse,
} from "~/server/types/common";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import { omitId } from "~/server/utils/mongoose";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import {
  CreateEditSubcategory,
  validateCreateOrEditSubcategory,
} from "~/server/validations/createOrEditSubcategoryValidations";

function RouteComponent() {
  const navigate = useNavigate();
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: handleCreateSubcategoryMutation } = useMutation<
    { data: CreateEditSubcategory },
    ISubcategoryCreationResponse
  >({
    fn: (vars) => withThrowGuard(vars, handleCreateSubcategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      navigate({ to: "/admin/subcategories" });
    },
  });

  const handleSubmit = async () => {
    await handleCreateSubcategoryMutation({
      data: values,
    });
  };

  const { renderSubcategoryForm, values } = useCreateOrEditSubcategory({
    handleSubmit: handleSubmit,
    isEditMode: false,
  });

  return renderSubcategoryForm();
}

export const Route = createFileRoute("/_adminLayout/admin/subcategory/create")({
  component: RouteComponent,
});

const handleCreateSubcategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: CreateEditSubcategory) =>
    schemaValidationResponse<typeof data>(
      validateCreateOrEditSubcategory(data),
    ),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) =>
          createSubcategory(omitId(validData)),
        ),
    );
  });
