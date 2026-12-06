import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrEditSubcategory from "~/client/hooks/useCreateOrEditSubcategory";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import {
  getSubcategoryById,
  updateSubcategory,
} from "~/server/services/subcategory.service";
import {
  ISubcategoryResponse,
  ISubcategoryUpdateResponse,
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
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

function RouteComponent() {
  const { useParams } = Route;
  const { subcategoryId } = useParams();
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: handleUpdateSubcategoryMutation } = useMutation<
    { data: CreateEditSubcategory },
    ISubcategoryUpdateResponse
  >({
    fn: (data) => withThrowGuard(data, handleUpdateSubcategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
    },
  });

  const { mutate: getSubcategoryByIdDataMutation } = useMutation<
    { data: string },
    ISubcategoryResponse
  >({
    fn: (data) => withThrowGuard(data, getSubcategoryByIdServerFn),
    onSuccess: async ({ data }) => {
      const { subcategory } = data;
      if (subcategory) {
        const patchedValues = {
            slug: subcategory.slug,
            subcategoryNameBg: subcategory.name.bg,
            subcategoryNameEn: subcategory.name.en,
        };
        patchValues(patchedValues);
      }
    },
  });

  const handleSubmit = async () => {
    await handleUpdateSubcategoryMutation({
      data: { id: subcategoryId, ...values },
    });
  };

  const { renderSubcategoryForm, values, patchValues } =
    useCreateOrEditSubcategory({
      handleSubmit: handleSubmit,
      isEditMode: true,
    });

  const init = async () => {
    await getSubcategoryByIdDataMutation({ data: subcategoryId });
  };

  useEffect(() => {
    init();
  }, []);

  return renderSubcategoryForm();
}

export const Route = createFileRoute(
  "/_adminLayout/admin/subcategory/update/$subcategoryId",
)({
  component: RouteComponent,
});

const getSubcategoryByIdServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () => withErrorGuard(data, (validId) => getSubcategoryById(validId.id)),
    );
  });

const handleUpdateSubcategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: CreateEditSubcategory) =>
    schemaValidationResponse<typeof data>(
      validateCreateOrEditSubcategory(data, true),
    ),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) =>
          updateSubcategory(String(validData.id), omitId(validData)),
        ),
    ),
  );
