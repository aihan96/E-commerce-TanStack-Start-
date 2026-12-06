import {
  ActionIcon,
  Button,
  Container,
  Flex,
  Group,
  Popover,
  rem,
  TextInput,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconSearch, IconShoppingBag } from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useUserCartContext } from "~/client/context/userCartContext";
import useLocalCart from "~/client/hooks/useLocalCart";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";
import { PaginationOperators, RegexOptions } from "~/common/types/common";
import { m } from "~/paraglide/messages";
import { LanguagePicker } from "../LanguagePicker/LanguagePicker";
import UserAvatar from "../UserAvatar/UserAvatar";
import classes from "./Header.module.css";

export default function Header({
  hideUserContext = false,
}: {
  hideUserContext?: boolean;
}) {
  const { localItems } = useLocalCart();
  const { userItems } = useUserCartContext();
  const [searchOpened, { toggle: toggleSearch, close: closeSearch }] =
    useDisclosure(false);
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    const value = searchValue.trim();
    if (!value) return;

    navigate({
      to: "/products",
      search: {
        page: 1,
        filter: [
          {
            filterKey: STOREFRONT_PRODUCT_FILTER_KEYS.PRODUCT_NAME,
            value,
            operator: PaginationOperators.REGEX,
            options: RegexOptions.I,
          },
        ],
      },
    });
    closeSearch();
  };

  return (
    <header className={classes.header}>
      <Container size={rem(1920)} className={classes.inner}>
        <Group className={classes.brand}>
          <Link to={"/"} className={classes.logoLink}>
            <img
              src={"/images/logo.png"}
              alt="store logo"
              className={classes.logo}
            />
          </Link>
        </Group>
        <Group className={classes.actions} wrap="nowrap">
          <Popover
            opened={searchOpened}
            onClose={closeSearch}
            position="bottom-end"
            width="min(90vw, 360px)"
            shadow="md"
            withArrow
          >
            <Popover.Target>
              <ActionIcon
                variant="transparent"
                aria-label={m.searchProducts()}
                onClick={toggleSearch}
              >
                <IconSearch size={18} />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown>
              <form onSubmit={handleSearchSubmit}>
                <TextInput
                  autoFocus
                  maxLength={100}
                  label={m.searchProducts()}
                  placeholder={m.searchProducts()}
                  value={searchValue}
                  onChange={(event) =>
                    setSearchValue(event.currentTarget.value)
                  }
                />
                <Button type="submit" fullWidth mt="sm">
                  {m.search()}
                </Button>
              </form>
            </Popover.Dropdown>
          </Popover>
          <LanguagePicker />
          {!hideUserContext && (
            <>
              <Button
                size={"xs"}
                variant={"default"}
                className={classes.shoppingCartContainer}
                renderRoot={(props) => (
                  <Link to="/shopping-cart" {...props}>
                    <Flex className={classes.cartWrapper}>
                      {(!!localItems.length || !!userItems.length) && (
                        <div className={classes.indicator} />
                      )}
                      <IconShoppingBag />
                    </Flex>
                  </Link>
                )}
              />
              <UserAvatar />
            </>
          )}
        </Group>
      </Container>
    </header>
  );
}
