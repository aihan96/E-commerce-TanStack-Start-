import { Grid, TextInput } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { m } from "~/paraglide/messages";
import { CreateEditSubcategory } from "~/server/validations/createOrEditSubcategoryValidations";
import FormNavigationActions from "../components/FormNavigationActions/FormNavigationActions";
import { createOrEditSubcategoryValidationRules } from "../validations/createOrEditSubcategoryValidations";
import useValidate from "./useValidate";

export default function useCreateOrEditSubcategory({
  isEditMode = false,
  handleSubmit = () => {},
}: {
  isEditMode?: boolean;
  handleSubmit?: () => void;
}) {
  const [subcategoryFields, setSubcategoryFields] =
    useState<CreateEditSubcategory>({
      slug: "",
      subcategoryNameBg: "",
      subcategoryNameEn: "",
    });

  const {
    values,
    isValid,
    setBlur,
    patchValues,
    handleChange,
    shouldShowError,
  } = useValidate(
    subcategoryFields,
    setSubcategoryFields,
    createOrEditSubcategoryValidationRules,
  );

  const renderSubcategoryForm = () => {
    const navigate = useNavigate();
    return (
      <>
        <h1>{isEditMode ? m.updateSubcategory() : m.createSubcategory()}</h1>
        <form>
          <Grid align="flex-start">
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <TextInput
                required
                label={m.subcategoryNameEn()}
                value={values.subcategoryNameEn}
                placeholder={m.subcategoryNameEn()}
                onBlur={() => setBlur("subcategoryNameEn")}
                onChange={(e) =>
                  handleChange("subcategoryNameEn", e.target.value)
                }
                error={shouldShowError("subcategoryNameEn")}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <TextInput
                required
                label={m.subcategoryNameBg()}
                value={values.subcategoryNameBg}
                placeholder={m.subcategoryNameBg()}
                onBlur={() => setBlur("subcategoryNameBg")}
                onChange={(e) =>
                  handleChange("subcategoryNameBg", e.target.value)
                }
                error={shouldShowError("subcategoryNameBg")}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <TextInput
                required
                label={m.slug()}
                value={values.slug}
                placeholder={m.slug()}
                onBlur={() => setBlur("slug")}
                onChange={(e) => handleChange("slug", e.target.value)}
                error={shouldShowError("slug")}
              />
            </Grid.Col>
          </Grid>
          <FormNavigationActions
            isValid={isValid}
            isEditMode={isEditMode}
            handleSubmit={handleSubmit}
            cancelAction={() => navigate({ to: "/admin/subcategories" })}
          />
        </form>
      </>
    );
  };

  return {
    values,
    patchValues,
    renderSubcategoryForm,
  };
}
