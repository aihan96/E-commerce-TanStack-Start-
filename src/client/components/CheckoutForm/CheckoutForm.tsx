import {
  Alert,
  Button,
  Grid,
  Paper,
  Stack,
  TextInput,
  Textarea,
} from "@mantine/core";
import { CountryCode } from "libphonenumber-js";
import { useCallback, useEffect, useState } from "react";
import TurnstileCaptcha from "~/client/components/TurnstileCaptcha/TurnstileCaptcha";
import { useUserCartContext } from "~/client/context/userCartContext";
import { useUserContext } from "~/client/context/userContext";
import usePhoneInput from "~/client/hooks/usePhoneInput";
import useValidate from "~/client/hooks/useValidate";
import { checkoutValidationRules } from "~/client/validations/checkoutValidations";
import { CURRENCY, toFixed } from "~/common/constants";
import { m } from "~/paraglide/messages";
import { ICartItemWithProduct, IOrder } from "~/server/types/common";

type CheckoutFormProps = {
  cartItems: ICartItemWithProduct[];
  handleSubmitCheckoutForm: (
    orderData: IOrder,
    countryCode: CountryCode,
    captchaToken: string,
  ) => void;
};

export default function CheckoutForm({
  cartItems,
  handleSubmitCheckoutForm,
}: CheckoutFormProps) {
  const [order, setOrder] = useState<IOrder>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    comments: "",
  });
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  //   const [delivery, setDelivery] = useState("");

  const { user } = useUserContext();
  const { userItems } = useUserCartContext();

  const {
    values,
    isValid,
    setBlur,
    shouldShowError,
    handleChange,
    patchValues,
  } = useValidate(order, setOrder, checkoutValidationRules);

  const { selectedCountryCode, renderPhoneInput } = usePhoneInput({
    renderTextInput: () => (
      <TextInput
        required
        w={"100%"}
        placeholder={m.yourPhoneNumber()}
        value={values.phone}
        onBlur={() => setBlur("phone")}
        onChange={(e) => handleChange("phone", e.target.value)}
        error={shouldShowError("phone")}
      />
    ),
  });

  const calculateTotalPrice = useCallback(
    (cartItems: ICartItemWithProduct[]) =>
      cartItems.reduce(
        (total, item) =>
          total + Number(item.product.price ?? 0) * item.quantity,
        0,
      ),
    [cartItems, userItems],
  );

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!isValid || !captchaToken) return;
    const token = captchaToken;
    setCaptchaToken("");
    setCaptchaKey((key) => key + 1);
    handleSubmitCheckoutForm(order, selectedCountryCode, token);
  };

  const disableSubmitButton = !isValid || !captchaToken;

  useEffect(() => {
    if (user) {
      patchValues({
        ...values,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      });
      // setOrder((prev) => ({
      //   ...prev,
      // }));
    }
  }, [user]);

  return (
    <Paper withBorder shadow="md" p={20} radius="md">
      <Alert color="blue" mb="md">
        {m["notifications.deliveryNotice"]()}
      </Alert>
      <form onSubmit={handleSubmit}>
        <Grid>
          <Grid.Col span={{ sm: 12, md: 6 }}>
            <TextInput
              required
              label={m.firstName()}
              placeholder={m.yourFirstName()}
              value={values.firstName}
              onBlur={() => setBlur("firstName")}
              onChange={(e) => handleChange("firstName", e.target.value)}
              error={shouldShowError("firstName")}
            />
          </Grid.Col>
          <Grid.Col span={{ sm: 12, md: 6 }}>
            <TextInput
              required
              label={m.lastName()}
              placeholder={m.yourLastName()}
              value={values.lastName}
              onBlur={() => setBlur("lastName")}
              onChange={(e) => handleChange("lastName", e.target.value)}
              error={shouldShowError("lastName")}
            />
          </Grid.Col>
          <Grid.Col span={{ sm: 12, md: 6 }}>
            <TextInput
              required
              label={m.email()}
              placeholder="example@mail.com"
              value={values.email}
              onBlur={() => setBlur("email")}
              onChange={(e) => handleChange("email", e.target.value)}
              error={shouldShowError("email")}
            />
          </Grid.Col>
          <Grid.Col span={{ sm: 12, md: 6 }}>
            <Stack align="stretch" justify="space-between" gap={5}>
              {renderPhoneInput()}
            </Stack>
          </Grid.Col>
          {/* <Grid.Col span={{ base: 12 }}>
            <Group gap={2} mb={"xs"}>
              <Text size="sm">Delivery</Text>
              <Text c="red.7" size="sm">
                *
              </Text>
            </Group>
            <Group>
              {["speedy", "ekont"].map((option) => (
                <Button
                  size="lg"
                  key={option}
                  type="button"
                  onClick={() => setDelivery(option)}
                  variant={delivery === option ? "primary" : "outline"}
                >
                  <Text tt={"capitalize"}>{option}</Text>
                </Button>
              ))}
            </Group>
          </Grid.Col> */}
          <Grid.Col span={{ base: 12 }}>
            <TextInput
              required
              label={m.address()}
              placeholder={m.deliveryAddress()}
              value={values.address}
              onBlur={() => setBlur("address")}
              onChange={(e) => handleChange("address", e.target.value)}
              error={shouldShowError("address")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12 }}>
            <Textarea
              label={m.comments()}
              value={values.comments}
              onBlur={() => setBlur("comments")}
              placeholder={m.commentsAdditionalInfo()}
              onChange={(e) => {
                setOrder((prev) => ({
                  ...prev,
                  comments: e.target.value,
                }));
              }}
              error={shouldShowError("comments")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12 }}>
            <TurnstileCaptcha
              key={captchaKey}
              action="checkout"
              onTokenChange={setCaptchaToken}
            />
          </Grid.Col>
          {/* <Grid.Col span={{ base: 12 }}>
            <div>
              <Radio label={m.cashOnDelivery()} defaultChecked />
            </div>
          </Grid.Col> */}
          <Grid.Col span={{ base: 12 }}>
            <Button
              fullWidth
              size="xl"
              type="submit"
              variant="gradient"
              disabled={disableSubmitButton}
            >
              {!!userItems.length &&
                `${m.completeOrder()} ${toFixed(calculateTotalPrice(userItems))} ${CURRENCY}`}
              {!!cartItems.length &&
                `${m.completeOrder()} ${toFixed(calculateTotalPrice(cartItems))} ${CURRENCY}`}
            </Button>
          </Grid.Col>
        </Grid>
      </form>
    </Paper>
  );
}
