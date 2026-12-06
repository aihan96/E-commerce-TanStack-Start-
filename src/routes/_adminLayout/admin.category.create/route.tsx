import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrEditCategory from "~/client/hooks/useCreateOrEditCategory";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { createCategory } from "~/server/services/category.service";
import {
  ICategoryCreationResponse,
} from "~/server/types/common";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import { omitId } from "~/server/utils/mongoose";
import {
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { getCreateOrEditCategoryData } from "~/server/validations/createOrEditCategoryValidations";

function RouteComponent() {
  const navigate = useNavigate();
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: handleCreateCategoryMutation } = useMutation<
    { data: FormData },
    ICategoryCreationResponse
  >({
    fn: (vars) => withThrowGuard(vars, handleCreateCategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      navigate({ to: "/admin/categories" });
    },
  });

  const handleSubmit = async () => {
    await handleCreateCategoryMutation({
      data: getCategoryFormData(),
    });
  };

  const { renderCategoryForm, getCategoryFormData } = useCreateOrEditCategory({
    handleSubmit: handleSubmit,
  });

  return renderCategoryForm();
}

export const Route = createFileRoute("/_adminLayout/admin/category/create")({
  component: RouteComponent,
});

const handleCreateCategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator(
    async (data: FormData) => await getCreateOrEditCategoryData(data),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) => createCategory(omitId(validData))),
    );
  });
