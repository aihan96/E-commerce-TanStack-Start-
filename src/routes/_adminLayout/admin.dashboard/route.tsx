import { Card, Container, Flex, Grid, Text } from "@mantine/core";
import {
  IconCategory,
  IconCategory2,
  IconShirt,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { INITIAL_FILTER_VALUES } from "~/client/hooks/useOrdersFiltering";
import { DEFAULT_PAGE_SIZE } from "~/common/constants";
import { QueryLink } from "~/common/types/common";
import { m } from "~/paraglide/messages";
import classes from "./nav.module.css";

function RouteComponent() {
  return (
    <Container size={660} mt={"25vh"}>
      <Grid grow gap={"lg"}>
        {data.map((link) => (
          <Grid.Col key={link.link} span={6} className={classes.linkItem}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Link
                key={link.label}
                to={link.link}
                search={{ ...link.search, filter: link.filter }}
              >
                <Card.Section>
                  <Flex justify="center" align="center">
                    <link.icon stroke={1.5} size={"60%"} />
                  </Flex>
                </Card.Section>
                <Card.Section mb={"sm"}>
                  <Flex justify="center" align="center">
                    <Text size="xl" fw={700} c={"dark"}>
                      {m[link.label]()}
                    </Text>
                  </Flex>
                </Card.Section>
              </Link>
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Container>
  );
}

type QueryLinkExtended = QueryLink & {
  icon: typeof IconTruckDelivery; // all icons have the same type, so we can use any of them as the type for the icon property
};
const data: QueryLinkExtended[] = [
  {
    link: "/admin/products",
    label: "products",
    icon: IconShirt,
    search: {
      page: 1,
      size: DEFAULT_PAGE_SIZE,
      sort: { sortKey: "createdAt", order: "desc" },
    },
  },
  {
    link: "/admin/categories",
    label: "categories",
    icon: IconCategory,
  },
  {
    link: "/admin/subcategories",
    label: "subcategories",
    icon: IconCategory2,
  },
  {
    link: "/admin/orders",
    label: "orders",
    icon: IconTruckDelivery,
    search: {
      page: 1,
      size: DEFAULT_PAGE_SIZE,
      sort: { sortKey: "createdAt", order: "desc" },
    },
    filter: INITIAL_FILTER_VALUES,
  },
];

export const Route = createFileRoute("/_adminLayout/admin/dashboard")({
  component: RouteComponent,
});
