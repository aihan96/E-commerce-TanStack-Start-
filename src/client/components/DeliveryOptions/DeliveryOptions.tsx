import { Grid } from "@mantine/core";
import {
  IconGift,
  IconProgressCheck,
  IconTruckDelivery,
  IconTruckReturn,
} from "@tabler/icons-react";
import DeliveryOption from "../DeliveryOption/DeliveryOption";

export default function DeliveryOptions() {
  const DELIVERY_OPTIONS = [
    {
      icon: IconTruckDelivery,
      headerKey: "fastDelivery",
      descriptionKey: "ekontOrSpeedy",
    },
    {
      icon: IconGift,
      headerKey: "review",
      descriptionKey: "testUponReceiving",
    },
    {
      icon: IconTruckReturn,
      headerKey: "return",
      descriptionKey: "exchangeWithin14Days",
    },
    {
      icon: IconProgressCheck,
      headerKey: "100%quality",
      descriptionKey: "onAllProducts",
    },
  ];

  return (
    <Grid mx={"xs"} my={"xl"} align="stretch">
      {DELIVERY_OPTIONS.map((deliveryOption) => (
        <DeliveryOption
          key={crypto.randomUUID()}
          icon={deliveryOption.icon}
          headerKey={deliveryOption.headerKey}
          descriptionKey={deliveryOption.descriptionKey}
        />
      ))}
    </Grid>
  );
}
