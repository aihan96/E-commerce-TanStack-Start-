import { ActionIcon, Container, Group, Text } from "@mantine/core";
import {
  IconBrandInstagram,
  IconBrandTwitter,
  IconBrandYoutube,
} from "@tabler/icons-react";
import classes from "./Footer.module.css";
import Logo from "/images/logo.png";

const data = [
  // {
  //   title: "Shop",
  //   links: [
  //     { label: "All products", link: "#" },
  //     { label: "New arrivals", link: "#" },
  //     { label: "Best sellers", link: "#" },
  //     { label: "Gift cards", link: "#" },
  //   ],
  // },
  {
    title: "Customer care",
    links: [
      { label: "Contact us", link: "#" },
      { label: "FAQs", link: "#" },
      { label: "Shipping & delivery", link: "#" },
      { label: "Returns & exchanges", link: "#" },
    ],
  },
  // {
  //   title: "Your account",
  //   links: [
  //     { label: "My account", link: "#" },
  //     { label: "Track an order", link: "#" },
  //     { label: "Shopping cart", link: "#" },
  //     { label: "Sign in", link: "#" },
  //   ],
  // },
  {
    title: "Information",
    links: [
      { label: "About us", link: "#" },
      { label: "Privacy policy", link: "#" },
      { label: "Terms of service", link: "#" },
    ],
  },
];

export default function Footer() {
  const groups = data.map((group) => {
    const links = group.links.map((link, index) => (
      <Text<"a">
        key={index}
        className={classes.link}
        component="a"
        href={link.link}
        onClick={(event) => event.preventDefault()}
      >
        {link.label}
      </Text>
    ));

    return (
      <div className={classes.wrapper} key={group.title}>
        <Text className={classes.title}>{group.title}</Text>
        {links}
      </div>
    );
  });

  return (
    <footer className={classes.footer}>
      <Container className={classes.inner}>
        <div className={classes.logo}>
          <img src={Logo} alt="store logo" width={150} />
          <Text size="xs" c="dimmed" className={classes.description}>
            Build fully functional accessible web applications faster than ever
          </Text>
        </div>
        <div className={classes.groups}>{groups}</div>
      </Container>
      <Container className={classes.afterFooter}>
        <Text c="dimmed" size="sm">
          © {new Date().getFullYear()} All rights reserved.
        </Text>

        <Group
          gap={0}
          className={classes.social}
          justify="flex-end"
          wrap="nowrap"
        >
          <ActionIcon size="lg" color="gray" variant="subtle">
            <IconBrandTwitter size={18} stroke={1.5} />
          </ActionIcon>
          <ActionIcon size="lg" color="gray" variant="subtle">
            <IconBrandYoutube size={18} stroke={1.5} />
          </ActionIcon>
          <ActionIcon size="lg" color="gray" variant="subtle">
            <IconBrandInstagram size={18} stroke={1.5} />
          </ActionIcon>
        </Group>
      </Container>
    </footer>
  );
}
