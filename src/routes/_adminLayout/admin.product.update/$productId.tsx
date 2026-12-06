import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { fromMinorCurrency } from "~/common/constants";
import { getLocale } from "~/paraglide/runtime";
import { getLocalizedName } from "~/common/localization/names";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import useCreateOrUpdateProduct from "~/client/hooks/useCreateOrUpdateProduct";
import { useMutation } from "~/client/hooks/useMutation";
import {
  createMultiSelectOption,
  initialProductPageSearchParams,
} from "~/common/constants";
import { Product } from "~/common/types/common";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import {
  getProductById,
  updateProduct,
} from "~/server/services/product.service";
import {
  IProductResponse,
  IProductUpdateResponse,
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
import { getCreateOrEditProductData } from "~/server/validations/createOrEditProductValidations";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

export const Route = createFileRoute(
  "/_adminLayout/admin/product/update/$productId",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { useParams } = Route;
  const { productId } = useParams();
  const navigate = useNavigate({ from: Route.fullPath });
  const { showSuccessNotification } = useCommonNotifications();

  const redirectToProductsPage = () =>
    navigate({
      to: "/admin/products",
      search: initialProductPageSearchParams,
    });

  const { mutate: handleUpdateProductMutation } = useMutation<
    { data: FormData },
    IProductUpdateResponse
  >({
    fn: (data) => withThrowGuard(data, handleUpdateProductServerFn),
    onSuccess: async () => {
      showSuccessNotification();
    },
  });

  const { mutate: getProductByIdDataMutation } = useMutation<
    { data: string },
    IProductResponse
  >({
    fn: (data) => withThrowGuard(data, getProductByIdServerFn),
    onSuccess: async ({ data }) => {
      const { product } = data;
      const patchedProductValues: Product = {
        files: [],
        sizes: product.sizes,
        price: fromMinorCurrency(product.price),
        inStock: product.inStock,
        productName: product.productName,
        description: product.description ?? "",
        imagesUrlsFromAPI: product.imagesUrlsFromAPI,
        productCategory: createMultiSelectOption(
          product.productCategory._id,
          getLocalizedName(product.productCategory.name, getLocale()),
        ),
        productSubcategory: createMultiSelectOption(
          product.productSubcategory._id,
          getLocalizedName(product.productSubcategory.name, getLocale()),
        ),
      };
      patchValues(patchedProductValues);
      setSelectedFileAsThumbnail(product.thumbnail);
    },
  });

  const init = async () => {
    await getProductByIdDataMutation({ data: productId });
  };

  const handleSubmit = async () => {
    await handleUpdateProductMutation({
      data: getProductFormData(productId),
    });
  };

  const {
    renderForm,
    patchValues,
    getProductFormData,
    setSelectedFileAsThumbnail,
  } = useCreateOrUpdateProduct({
    handleSubmit: handleSubmit,
    handleOnCancel: redirectToProductsPage,
    isEditMode: true,
  });

  useEffect(() => {
    init();
  }, []);

  return renderForm();
}

const getProductByIdServerFn = createServerFn({
  method: "GET",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () => withErrorGuard(data, (validId) => getProductById(validId.id)),
    );
  });

const handleUpdateProductServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  // TanStack Start constraint: FormData must be the top-level payload.
  // If nested inside an object, it fails JSON serialization (methods/files can't be stringified).
  .validator(
    async (data: FormData) => await getCreateOrEditProductData(data, true),
  )
  .handler(async ({ data, context }) =>
    handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) =>
          updateProduct(String(validData.id), omitId(validData)),
        ),
    ),
  );
