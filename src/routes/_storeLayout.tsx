import { createFileRoute } from "@tanstack/react-router";
import StoreLayout from "~/client/layouts/storeLayout/StoreLayout";

export const Route = createFileRoute("/_storeLayout")({
  component: RouteComponent,
});

function RouteComponent() {
  return <StoreLayout />;
}
