import { useEffect, useState } from "react";
import { Subcategory } from "~/server/models/subcategory.model";
import { ISubcategoriesResponse, WithIdString } from "~/server/types/common";
import { withThrowGuard } from "~/server/utils/validationResponse";
import { useMutation } from "./useMutation";
import { getSubcategoriesServerFn } from "~/server/api/getSubcategories";

export default function useSubcategories() {
  const [subcategories, setSubcategories] = useState<
    WithIdString<Subcategory>[]
  >([]);

  const { mutate: getSubcategoriesDataMutation } = useMutation<
    { data: typeof subcategories },
    ISubcategoriesResponse
  >({
    fn: () => withThrowGuard(undefined, getSubcategoriesServerFn),
    onSuccess: async ({ data }) => {
      setSubcategories(data.subcategories);
    },
  });

  const getSubcategoriesDataHandle = async () => {
    await getSubcategoriesDataMutation();
  };

  useEffect(() => {
    getSubcategoriesDataHandle();
  }, []);

  return { subcategories, getSubcategoriesDataHandle };
}
