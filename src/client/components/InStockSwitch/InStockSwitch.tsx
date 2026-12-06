import { Flex, rem, Switch, useMantineTheme } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import { SyntheticEvent } from "react";
import { m } from "~/paraglide/messages";

export default function InStockSwitch({
  inStock,
  handleSwitchChange,
}: {
  inStock: boolean;
  handleSwitchChange: (e: SyntheticEvent<HTMLInputElement>) => void;
}) {
  const theme = useMantineTheme();
  return (
    <Flex>
      <Switch
        color="teal"
        name="inStock"
        label={m.inStock()}
        onChange={handleSwitchChange}
        checked={inStock}
        thumbIcon={
          inStock ? (
            <IconCheck
              stroke={3}
              color={theme.colors.teal[6]}
              style={{ width: rem(12), height: rem(12) }}
            />
          ) : (
            <IconX
              stroke={3}
              color={theme.colors.red[6]}
              style={{ width: rem(12), height: rem(12) }}
            />
          )
        }
      />
    </Flex>
  );
}
