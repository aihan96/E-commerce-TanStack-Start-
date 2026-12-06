import { Alert, Button, Group, Modal, Table, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconEdit,
  IconPlayerPause,
  IconPlayerPlay,
  IconTrash,
} from "@tabler/icons-react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import useCommonNotifications from "~/client/hooks/useCommonNotifications";
import { useMutation } from "~/client/hooks/useMutation";
import useSubcategories from "~/client/hooks/useSubcategories";
import EmptyState from "~/client/components/EmptyState/EmptyState";
import { isAdminMiddleware } from "~/middlewares/adminMiddleware";
import { databaseMiddleware } from "~/middlewares/databaseMiddleware";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import { getLocalizedName } from "~/common/localization/names";
import {
  deactivateSubcategory,
  permanentlyDeleteSubcategory,
  reactivateSubcategory,
} from "~/server/services/subcategory.service";
import {
  ISubcategoryDeleteResponse,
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
  const navigate = useNavigate();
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
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<
    string | null
  >(null);

  const { subcategories, getSubcategoriesDataHandle } = useSubcategories();
  const { showSuccessNotification } = useCommonNotifications();

  const { mutate: deactivateSubcategoryMutation } = useMutation<
    { data: string },
    ISubcategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, deactivateSubcategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      getSubcategoriesDataHandle();
    },
  });

  const { mutate: permanentlyDeleteSubcategoryMutation } = useMutation<
    { data: string },
    ISubcategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, permanentlyDeleteSubcategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      getSubcategoriesDataHandle();
    },
  });

  const { mutate: reactivateSubcategoryMutation } = useMutation<
    { data: string },
    ISubcategoryDeleteResponse
  >({
    fn: (vars) => withThrowGuard(vars, reactivateSubcategoryServerFn),
    onSuccess: async () => {
      showSuccessNotification();
      await getSubcategoriesDataHandle();
    },
  });

  const handleDeactivateModalClose = () => {
    closeDeactivateModal();
    setSelectedSubcategoryId(null);
  };

  const handleDeleteModalClose = () => {
    closeDeleteModal();
    setSelectedSubcategoryId(null);
  };

  const handleReactivateModalClose = () => {
    closeReactivateModal();
    setSelectedSubcategoryId(null);
  };

  const handleDeactivateModal = (id: string) => {
    setSelectedSubcategoryId(id);
    openDeactivateModal();
  };

  const handleDeleteModal = (id: string) => {
    setSelectedSubcategoryId(id);
    openDeleteModal();
  };

  const handleReactivateModal = (id: string) => {
    setSelectedSubcategoryId(id);
    openReactivateModal();
  };

  const handleSubcategoryDeactivate = async () => {
    await deactivateSubcategoryMutation({ data: selectedSubcategoryId! });
    handleDeactivateModalClose();
  };

  const handleSubcategoryPermanentDelete = async () => {
    await permanentlyDeleteSubcategoryMutation({
      data: selectedSubcategoryId!,
    });
    handleDeleteModalClose();
  };

  const handleSubcategoryReactivate = async () => {
    await reactivateSubcategoryMutation({ data: selectedSubcategoryId! });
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

  const rows = subcategories.map((subcategory) => (
    <Table.Tr key={subcategory._id}>
      <Table.Td>{getLocalizedName(subcategory.name, getLocale())}</Table.Td>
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
              to={`/admin/subcategory/update/$subcategoryId`}
              params={{ subcategoryId: subcategory._id }}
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
          type="button"
          color="orange"
          variant="light"
          onClick={() =>
            subcategory.isActive === false
              ? handleReactivateModal(subcategory._id)
              : handleDeactivateModal(subcategory._id)
          }
        >
          {subcategory.isActive === false ? (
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
          onClick={() => handleDeleteModal(subcategory._id)}
          disabled={subcategory.isActive !== false}
        >
          <IconTrash />
        </Button>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between">
        <h1>{m.subcategories()}</h1>
        <Button
          type="button"
          onClick={() => navigate({ to: "/admin/subcategory/create" })}
        >
          {m.addNewSubcategory()}
        </Button>
      </Group>
      <Alert color="blue" mt="md" mb="md">
        {m.subcategoryManagementInfo()}
      </Alert>
      {subcategories.length ? (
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
        <Text>{m.subcategoryWillBeDeactivated()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleDeactivateModalClose}>
            {m.close()}
          </Button>
          <Button type="button" onClick={handleSubcategoryDeactivate}>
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
        <Text>{m.subcategoryWillBeReactivated()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleReactivateModalClose}>
            {m.close()}
          </Button>
          <Button type="button" onClick={handleSubcategoryReactivate}>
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
        <Text>{m.subcategoryWillBeDeleted()}</Text>

        <Group mt="xl">
          <Button variant="default" onClick={handleDeleteModalClose}>
            {m.close()}
          </Button>
          <Button
            type="button"
            onClick={handleSubcategoryPermanentDelete}
            color="red"
          >
            {m.delete()}
          </Button>
        </Group>
      </Modal>
    </>
  );
}

export const Route = createFileRoute("/_adminLayout/admin/subcategories")({
  component: RouteComponent,
});

const deactivateSubcategoryServerFn = createServerFn({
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
          deactivateSubcategory(validData.id),
        ),
    );
  });

const reactivateSubcategoryServerFn = createServerFn({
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
          reactivateSubcategory(validData.id),
        ),
    );
  });

const permanentlyDeleteSubcategoryServerFn = createServerFn({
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
          permanentlyDeleteSubcategory(validData.id),
        ),
    );
  });
