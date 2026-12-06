import { Flex, Grid, Text, Title, useMantineTheme } from "@mantine/core";
import { IconProps } from "@tabler/icons-react";
import { ReactNode } from "react";
import { dynamicKey, MessageKey } from "~/common/localization/messages";
import classes from "./DeliveryOption.module.css";

export default function DeliveryOption(item: {
  icon: (props: IconProps) => ReactNode;
  headerKey: string;
  descriptionKey: string;
}) {
  const theme = useMantineTheme();

  return (
    <Grid.Col
      span={{ base: 12, xs: 6, sm: 6, md: 3 }}
      className={classes.deliveryOptionContainer}
    >
      <Flex
        bg={theme.colors.gray[2]}
        p={"lg"}
        px={"xs"}
        className={classes.deliveryOption}
      >
        <Flex mr={"sm"}>
          <item.icon size={50} color={theme.colors.blue[9]} />
        </Flex>
        <div>
          <Title c={theme.colors.blue[9]} order={4}>
            {dynamicKey(item.headerKey as MessageKey)}
          </Title>
          <Text
            lh={"md"}
            fz={"sm"}
            className={classes.deliveryOptionDescription}
          >
            {dynamicKey(item.descriptionKey as MessageKey)}
          </Text>
        </div>
      </Flex>
    </Grid.Col>
  );
}
