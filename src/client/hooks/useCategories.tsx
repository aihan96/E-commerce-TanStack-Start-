import { useEffect, useState } from "react";
import { getCategoriesServerFn } from "~/server/api/getCategories";
import {
  CategoryWithPopulatedSubcategories,
  ICategoriesResponse,
} from "~/server/types/common";
import { withThrowGuard } from "~/server/utils/validationResponse";
import { useMutation } from "./useMutation";

export default function useCategories() {
  const [categories, setCategories] = useState<
    CategoryWithPopulatedSubcategories[]
  >([]);

  const { mutate: getCategoriesDataMutation } = useMutation<
    { data: typeof categories },
    ICategoriesResponse
  >({
    fn: () => withThrowGuard(undefined, getCategoriesServerFn),
    onSuccess: async ({ data }) => {
      setCategories(data.categories as CategoryWithPopulatedSubcategories[]);
    },
  });

  const getCategoriesDataHandle = async () => {
    await getCategoriesDataMutation();
  };

  useEffect(() => {
    getCategoriesDataHandle();
  }, []);

  return { categories, getCategoriesDataHandle };
}
