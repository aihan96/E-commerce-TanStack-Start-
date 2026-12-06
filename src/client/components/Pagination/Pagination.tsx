import { Button, Group } from "@mantine/core";
import { usePagination } from "@mantine/hooks";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

export default function Pagination({
  totalPages,
  page,
  onPageChange,
}: {
  totalPages: number;
  page: number;
  onPageChange?: (page: number) => void;
}) {
  const pagination = usePagination({
    total: totalPages,
    initialPage: 1,
    page: page + 1,
  });

  const isDisabledNext =
    (pagination.range[pagination.range.length - 1] as number) === page + 1;
  const isDisabledPrevious = (pagination.range[0] as number) - 1 === page;

  return (
    <Group justify="flex-end" my={"md"} gap={"xs"}>
      {/* render previous button/link */}
      {isDisabledPrevious ? (
        <Button p={"xs"} type="button" variant={"default"} disabled>
          <IconChevronLeft size={16} />
        </Button>
      ) : (
        <Button
          p={"xs"}
          variant={"default"}
          renderRoot={(props) => (
            <Link
              to="."
              search={(prev) => {
                return {
                  ...prev,
                  page: Math.abs(prev.page - 1),
                };
              }}
              {...props}
              onClick={(event) => {
                props.onClick?.(event);
                if (!event.defaultPrevented && onPageChange) {
                  event.preventDefault();
                  onPageChange(page);
                }
              }}
            >
              <IconChevronLeft size={16} />
            </Link>
          )}
        />
      )}
      {/* pagination items */}
      {pagination.range.map((item: number | "dots") => {
        if (item === "dots") return <div key={crypto.randomUUID()}>...</div>;
        const isActive = item - 1 === page;

        return (
          <Button
            key={item}
            p={"xs"}
            variant={isActive ? "light" : "default"}
            renderRoot={(props) => (
              <Link
                to="."
                search={(prev) => {
                  return {
                    ...prev,
                    page: Math.abs(item),
                  };
                }}
                {...props}
                onClick={(event) => {
                  props.onClick?.(event);
                  if (!event.defaultPrevented && onPageChange) {
                    event.preventDefault();
                    onPageChange(item);
                  }
                }}
              >
                {item}
              </Link>
            )}
          />
        );
      })}
      {/* render next button/link */}
      {isDisabledNext ? (
        <Button p={"xs"} type="button" variant={"default"} disabled>
          <IconChevronRight size={16} />
        </Button>
      ) : (
        <Button
          p={"xs"}
          variant={"default"}
          renderRoot={(props) => (
            <Link
              to="."
              search={(prev) => {
                return {
                  ...prev,
                  page: Math.abs(prev.page + 1),
                };
              }}
              {...props}
              onClick={(event) => {
                props.onClick?.(event);
                if (!event.defaultPrevented && onPageChange) {
                  event.preventDefault();
                  onPageChange(page + 2);
                }
              }}
            >
              <IconChevronRight size={16} />
            </Link>
          )}
        />
      )}
    </Group>
  );
}
