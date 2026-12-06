import { Burger, Container, Group, rem } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Link } from "@tanstack/react-router";
import AdminUserAvatar from "../AdminUserAvatar/AdminUserAvatar";
import { LanguagePicker } from "../LanguagePicker/LanguagePicker";
import classes from "./adminHeader.module.css";

// const links = [
//   { link: "/admin/product/create", label: "products" },
//   { link: "/admin/categories", label: "categories" },
//   { link: "/admin/subcategories", label: "subcategories" },
// ];

export default function AdminHeader() {
  const [opened, { toggle }] = useDisclosure(false);

  return (
    <header className={classes.header}>
      <Container size={rem(1920)} className={classes.inner}>
        <Group>
          <Link to={"/"}>
            <img src={"/images/logo.png"} alt="store logo" width={150} />
          </Link>
        </Group>
        <Group>
          <LanguagePicker />
          <AdminUserAvatar />
          <Burger opened={opened} onClick={toggle} hiddenFrom="xs" size="sm" />
        </Group>
      </Container>
    </header>
  );
}
