import { CartResponse } from "~/server/types/common";
import { useMutation } from "./useMutation";
import { withThrowGuard } from "~/server/utils/validationResponse";
import { getUserCartDataServerFn } from "~/server/api/getCart";
import { useUserCartContext } from "../context/userCartContext";

export default function useFetchCart() {
  const { setUserItems } = useUserCartContext();

  const { mutate: getUserCartDataMutation } = useMutation<
    { data: unknown },
    CartResponse
  >({
    fn: () => withThrowGuard(undefined, getUserCartDataServerFn),
    onSuccess: async ({ data }) => {
      setUserItems(data.cart);
    },
  });

  return { getUserCartDataMutation };
}
