import { Alert, Button, Group, Modal, Table, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconEdit,
  IconPlayerPause,
  IconPlayerPlay,
  IconTrash,
} from "@tabler/icons-react";
import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import useCategories from "~/client/hooks/useCategories";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import { getLocalizedName } from "~/common/localization/names";
import {
  deactivateCategory,
  permanentlyDeleteCategory,
  reactivateCategory,
} from "~/server/services/category.service";
import {
  ICategoryDeleteResponse,
} from "~/server/types/common";
import {
  handleIsAdminRedirect,
  handleRedirectOrFetch,
} from "~/server/utils/routeGuards";
import {
  schemaValidationResponse,
  withErrorGuard,
  withThrowGuard,
} from "~/server/utils/validationResponse";
import {
  MongoDbId,
  validateMongoDbId,
} from "~/server/validations/mongoDbIdValidation";

function RouteComponent() {
  const router = useRouter();
  const [
    deactivateModalOpened,
    { close: closeDeactivateModal, open: openDeactivateModal },
  ] = useDisclosure(false);
  const [
    deleteModalOpened,
    { close: closeDeleteModal, open: openDeleteModal },
  ] = useDisclosure(false);
  const [
    reactivateModalOpened,
    { close: closeReactivateModal, open: openReactivateModal },
  ] = useDisclosure(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );

  const { showSuccessNotification } = useCommonNotifications();

  const { categories, getCategoriesDataHandle } = useCategories();

  const { mutate: deactivateCategoryMutation } = useMutation<
    { data: string },
    ICategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, deactivateCategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      await getCategoriesDataHandle();
    },
  });

  const { mutate: permanentlyDeleteCategoryMutation } = useMutation<
    { data: string },
    ICategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, permanentlyDeleteCategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      await getCategoriesDataHandle();
    },
  });

  const { mutate: reactivateCategoryMutation } = useMutation<
    { data: string },
    ICategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, reactivateCategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      await getCategoriesDataHandle();
    },
  });

  const handleDeactivateModalClose = () => {
    closeDeactivateModal();
    setSelectedCategoryId(null);
  };

  const handleDeleteModalClose = () => {
    closeDeleteModal();
    setSelectedCategoryId(null);
  };

  const handleReactivateModalClose = () => {
    closeReactivateModal();
    setSelectedCategoryId(null);
  };

  const handleDeactivateModal = (id: string) => {
    setSelectedCategoryId(id);
    openDeactivateModal();
  };

  const handleDeleteModal = (id: string) => {
    setSelectedCategoryId(id);
    openDeleteModal();
  };

  const handleReactivateModal = (id: string) => {
    setSelectedCategoryId(id);
    openReactivateModal();
  };

  const handleCategoryDeactivate = async () => {
    await deactivateCategoryMutation({ data: selectedCategoryId! });
    handleDeactivateModalClose();
  };

  const handleCategoryPermanentDelete = async () => {
    await permanentlyDeleteCategoryMutation({ data: selectedCategoryId! });
    handleDeleteModalClose();
  };

  const handleCategoryReactivate = async () => {
    await reactivateCategoryMutation({ data: selectedCategoryId! });
    handleReactivateModalClose();
  };

  const ths = (
    <Table.Tr>
      <Table.Th>{m.name()}</Table.Th>
      <Table.Th></Table.Th>
      <Table.Th></Table.Th>
      <Table.Th></Table.Th>
    </Table.Tr>
  );

  const rows = useMemo(
    () =>
      categories.map((category) => (
        <Table.Tr key={category._id}>
          <Table.Td>{getLocalizedName(category.name, getLocale())}</Table.Td>
          <Table.Td width={"5%"}>
            <Button
              p={"xs"}
              type="button"
              variant={"light"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              renderRoot={(props) => (
                <Link
                  to="/admin/category/update/$categoryId"
                  params={{ categoryId: category._id }}
                  {...props}
                >
                  <IconEdit />
                </Link>
              )}
            />
          </Table.Td>
          <Table.Td width={"5%"}>
            <Button
              px={"xs"}
              color="orange"
              variant="light"
              type="button"
              onClick={() =>
                category.isActive === false
                  ? handleReactivateModal(category._id)
                  : handleDeactivateModal(category._id)
              }
            >
              {category.isActive === false ? (
                <IconPlayerPlay />
              ) : (
                <IconPlayerPause />
              )}
            </Button>
          </Table.Td>
          <Table.Td width={"5%"}>
            <Button
              px={"xs"}
              color="red"
              variant="light"
              type="button"
              onClick={() => handleDeleteModal(category._id)}
              disabled={category.isActive !== false}
            >
              <IconTrash />
            </Button>
          </Table.Td>
        </Table.Tr>
      )),
    [categories],
  );

  return (
    <>
      <Group justify="space-between">
        <h1>{m.categories()}</h1>
        <Button
          type="button"
          onClick={() => router.navigate({ to: "/admin/category/create" })}
        >
          {m.addNewCategory()}
        </Button>
      </Group>
      <Alert color="blue" mt="md" mb="md">
        {m.categoryManagementInfo()}
      </Alert>
      {categories.length ? (
        <Table.ScrollContainer minWidth={700}>
          <Table highlightOnHover withTableBorder>
            <Table.Thead>{ths}</Table.Thead>
            <Table.Tbody>{rows}</Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      ) : (
        <EmptyState />
      )}

      <Modal
        opened={deactivateModalOpened}
        onClose={handleDeactivateModalClose}
        size="auto"
        title={m.areYouSureThatYouWantToDeactivate()}
      >
        <Text>{m.categoryWillBeDeactivated()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleDeactivateModalClose}>
            {m.close()}
          </Button>
          <Button onClick={handleCategoryDeactivate} type="button">
            {m.deactivate()}
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={reactivateModalOpened}
        onClose={handleReactivateModalClose}
        size="auto"
        title={m.areYouSureThatYouWantToReactivate()}
      >
        <Text>{m.categoryWillBeReactivated()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleReactivateModalClose}>
            {m.close()}
          </Button>
          <Button onClick={handleCategoryReactivate} type="button">
            {m.reactivate()}
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={deleteModalOpened}
        onClose={handleDeleteModalClose}
        size="auto"
        title={m.areYouSureThatYouWantToDelete()}
      >
        <Text>{m.categoryWillBeDeleted()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleDeleteModalClose}>
            {m.close()}
          </Button>
          <Button
            onClick={handleCategoryPermanentDelete}
            type="button"
            color="red"
          >
            {m.delete()}
          </Button>
        </Group>
      </Modal>
    </>
  );
}

export const Route = createFileRoute("/_adminLayout/admin/categories")({
  component: RouteComponent,
});

const deactivateCategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) => deactivateCategory(validData.id)),
    );
  });

const reactivateCategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) => reactivateCategory(validData.id)),
    );
  });

const permanentlyDeleteCategoryServerFn = createServerFn({
  method: "POST",
})
  .middleware([isAdminMiddleware, databaseMiddleware])
  .validator((data: string) =>
    schemaValidationResponse<MongoDbId>(validateMongoDbId(data)),
  )
  .handler(async ({ data, context }) => {
    return handleRedirectOrFetch(
      () => handleIsAdminRedirect(context.isAdmin),
      () =>
        withErrorGuard(data, (validData) =>
          permanentlyDeleteCategory(validData.id),
        ),
    );
  });
