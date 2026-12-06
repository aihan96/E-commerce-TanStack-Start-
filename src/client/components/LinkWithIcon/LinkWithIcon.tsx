import { Button, ButtonProps, Flex, Group } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { QueryLink } from "~/common/types/common";
import { dynamicKey } from "~/common/localization/messages";
import classes from "./LinkWithIcon.module.css";

export default function LinkWithIcon({
  navigationProps,
  buttonProps,
  customLabel,
}: {
  navigationProps: QueryLink;
  buttonProps?: ButtonProps;
  customLabel?: string;
}) {
  const { link, search, filter, label } = navigationProps;
  return (
    <Button
      p={"xs"}
      mt={"md"}
      variant={"filled"}
      size="lg"
      {...buttonProps}
      className={classes.LinkWithIcon}
      renderRoot={(props) => (
        <Link to={link} {...props} search={{ ...search, filter: filter }}>
          <Group
            align="center"
            justify="space-between"
            gap={0}
            h={"100%"}
            w={"100%"}
          >
            <Flex justify={"space-between"} w={"100%"}>
              <div className={classes.linkTextKey}>
                {customLabel || dynamicKey(label)}
              </div>
              <IconChevronRight />
            </Flex>
          </Group>
        </Link>
      )}
    />
  );
}
