import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrEditCategory from "~/client/hooks/useCreateOrEditCategory";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import {
  getCategoryById,
  updateCategory,
} from "~/server/services/category.service";
import {
  ICategoryResponse,
  ICategoryUpdateResponse,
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
import { getCreateOrEditCategoryData } from "~/server/validations/createOrEditCategoryValidations";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

function RouteComponent() {
  const { useParams } = Route;
  const { categoryId } = useParams();
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: handleUpdateCategoryMutation } = useMutation<
    { data: FormData },
    ICategoryUpdateResponse
  >({
    fn: (data) => withThrowGuard(data, handleUpdateCategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
    },
  });

  const { mutate: getCategoryByIdDataMutation } = useMutation<
    { data: string },
    ICategoryResponse
  >({
    fn: (data) => withThrowGuard(data, getCategoryByIdServerFn),
    onSuccess: async ({ data }) => {
      const { category } = data;
      if (category) {
        const patchedValues = {
          slug: category.slug,
          categoryNameBg: category.name?.bg || "",
          categoryNameEn: category.name?.en || "",
          selectedSubcategories: category.subcategories.map((subcategory) =>
            subcategory._id.toString(),
          ),
          files: [],
          thumbnail: category.thumbnail || "",
        };
        patchValues(patchedValues);
      }
    },
  });

  const init = async () => {
    await getCategoryByIdDataMutation({ data: categoryId });
  };

  const handleSubmit = async () => {
    await handleUpdateCategoryMutation({
      data: getCategoryFormData(categoryId),
    });
  };

  const { patchValues, renderCategoryForm, getCategoryFormData } =
    useCreateOrEditCategory({
      handleSubmit: handleSubmit,
      isEditMode: true,
    });

  useEffect(() => {
    init();
  }, []);

  return renderCategoryForm();
}

export const Route = createFileRoute(
  "/_adminLayout/admin/category/update/$categoryId",
)({
  component: RouteComponent,
});

const getCategoryByIdServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () => withErrorGuard(data, (validId) => getCategoryById(validId.id)),
    );
  });

const handleUpdateCategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  // TanStack Start constraint: FormData must be the top-level payload.
  // If nested inside an object, it fails JSON serialization (methods/files can't be stringified).
  .validator(
    async (data: FormData) => await getCreateOrEditCategoryData(data, true),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) =>
          updateCategory(String(validData.id), omitId(validData)),
        ),
    ),
  );
