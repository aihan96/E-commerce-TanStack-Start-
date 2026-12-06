import { Button, Container, Flex } from "@mantine/core";
import { Outlet, useLocation, useRouter } from "@tanstack/react-router";
import BackendResponseErrorAlert from "~/client/components/BackendResponseErrorAlert/BackendResponseErrorAlert";
import useResetErrorAlertOnPageChange from "~/client/hooks/useResetErrorAlertOnPageChange";
import { m } from "~/paraglide/messages";
import AdminHeader from "../../components/AdminHeader/AdminHeader";
import classes from "./adminLayout.module.css";

export default function AdminLayout() {
  const router = useRouter();
  const location = useLocation();
  const { errorAlerts } = useResetErrorAlertOnPageChange();
  return (
    <>
      <AdminHeader />
      <Flex>
        <Container fluid w={"100%"} className={classes.headerFixedOffset}>
          <BackendResponseErrorAlert feedbacks={errorAlerts} />
          {location.pathname !== "/admin/dashboard" && (
            <Button
              variant="outline"
              mt={"md"}
              onClick={() => router.navigate({ to: "/admin/dashboard" })}
            >
              {m.adminHomepage()}
            </Button>
          )}
          <Outlet />
        </Container>
      </Flex>
    </>
  );
}
