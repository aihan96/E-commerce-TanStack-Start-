import { createFileRoute } from "@tanstack/react-router";
import AdminLayout from "~/client/layouts/adminLayout/adminLayout";

export const Route = createFileRoute("/_adminLayout")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <AdminLayout />
    </>
  );
}
