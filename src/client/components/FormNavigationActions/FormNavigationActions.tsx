import { Button, Group } from "@mantine/core";
import { m } from "~/paraglide/messages";

export default function FormNavigationActions({
  isValid,
  isEditMode,
  cancelAction,
  handleSubmit,
}: {
  isValid: boolean;
  isEditMode: boolean;
  cancelAction: () => void;
  handleSubmit: () => void;
}) {
  return (
    <Group mt="md" mb="md">
      <Button type="button" variant="default" onClick={cancelAction}>
        {m.cancel()}
      </Button>
      <Button
        type="button"
        disabled={!isValid}
        onClick={() => {
          isValid && handleSubmit();
        }}
      >
        {isEditMode ? m.update() : m.create()}
      </Button>
    </Group>
  );
}
