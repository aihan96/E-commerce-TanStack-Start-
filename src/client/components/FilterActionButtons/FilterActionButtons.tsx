import { Button, Group } from "@mantine/core";
import { m } from "~/paraglide/messages";

export default function FilterActionButton({
  disableApplyFilter,
  handleSearch,
  dataResponse,
  filter,
  resetFiltersAndSorting,
}: {
  disableApplyFilter: boolean;
  handleSearch: () => void;
  dataResponse: any[];
  filter: string[];
  resetFiltersAndSorting: () => void;
}) {
  return (
    <>
      <Group justify="flex-end">
        <Button
          disabled={disableApplyFilter}
          onClick={() => {
            !disableApplyFilter && handleSearch();
          }}
          variant="light"
        >
          {m.applyFilters()}
        </Button>
        <Button
          disabled={!dataResponse.length && !filter?.length}
          onClick={() => resetFiltersAndSorting()}
          variant="default"
        >
          {m.resetFilters()}
        </Button>
      </Group>
    </>
  );
}
