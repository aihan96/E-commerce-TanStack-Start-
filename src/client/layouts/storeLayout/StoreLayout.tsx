import { Container, Flex, Grid } from "@mantine/core";
import { Outlet } from "@tanstack/react-router";
import { ReactNode } from "react";
import BackendResponseErrorAlert from "~/client/components/BackendResponseErrorAlert/BackendResponseErrorAlert";
import Footer from "~/client/components/Footer/Footer";
import Header from "~/client/components/Header/Header";
import useResetErrorAlertOnPageChange from "~/client/hooks/useResetErrorAlertOnPageChange";
import classes from "./StoreLayout.module.css";

export default function StoreLayout({
  children,
  hideUserContext = false,
}: {
  children?: ReactNode;
  hideUserContext?: boolean;
}) {
  const { errorAlerts } = useResetErrorAlertOnPageChange();

  return (
    <>
      <Header hideUserContext={hideUserContext} />
      <Flex>
        <Container
          fluid
          w={"100%"}
          className={`${classes.headerFixedOffset} ${classes.container}`}
        >
          {!!errorAlerts.length && (
            <Grid mb={"xl"} mx={"xs"}>
              <Grid.Col span={{ base: 12 }}>
                <BackendResponseErrorAlert feedbacks={errorAlerts} />
              </Grid.Col>
            </Grid>
          )}
          <Outlet />
          {children}
        </Container>
      </Flex>
      <Footer />
    </>
  );
}
