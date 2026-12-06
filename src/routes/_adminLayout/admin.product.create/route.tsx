import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrUpdateProduct from "~/client/hooks/useCreateOrUpdateProduct";
import { useMutation } from "~/client/hooks/useMutation";
import { initialProductPageSearchParams } from "~/common/constants";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { createProduct } from "~/server/services/product.service";
import { IProductCreationResponse } from "~/server/types/common";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import { omitId } from "~/server/utils/mongoose";
import {
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import { getCreateOrEditProductData } from "~/server/validations/createOrEditProductValidations";

export const Route = createFileRoute("/_adminLayout/admin/product/create")({
  // ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate({ from: Route.fullPath });
  const { showSuccessNotification } = useCommonNotifications();

  const handleSubmit = async () => {
    await handleCreateProductMutation({
      data: getProductFormData(),
    });
  };

  const redirectToProductsPage = () =>
    navigate({
      to: "/admin/products",
      search: initialProductPageSearchParams,
    });

  const { renderForm, getProductFormData } = useCreateOrUpdateProduct({
    handleSubmit: handleSubmit,
    handleOnCancel: redirectToProductsPage,
  });

  const { mutate: handleCreateProductMutation } = useMutation<
    { data: FormData },
    IProductCreationResponse
  >({
    fn: (vars) => withThrowGuard(vars, handleCreateProductServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      redirectToProductsPage();
    },
  });

  return renderForm();
}

const handleCreateProductServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator(async (data: FormData) => await getCreateOrEditProductData(data))
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) => createProduct(omitId(validData))),
    );
  });
