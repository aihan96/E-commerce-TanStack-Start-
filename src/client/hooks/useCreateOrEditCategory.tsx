import {
  Button,
  FileButton,
  Grid,
  Group,
  MultiSelect,
  TextInput,
} from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import { SyntheticEvent, useRef, useState } from "react";
import {
  createMultiSelectOption,
  GridColSpan,
  SUPPORTED_IMAGE_MIME_TYPES,
} from "~/common/constants";
import {
  Base64WithProps,
  FilesWithProps,
  ICategory,
} from "~/common/types/common";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import Base64ImagePreview from "../components/Base64ImagePreview/Base64ImagePreview";
import FormNavigationActions from "../components/FormNavigationActions/FormNavigationActions";
import ImageFromAPIPreview from "../components/ImageFromAPIPreview/ImageFromAPIPreview";
import { createOrEditCategoryValidationRules } from "../validations/createOrEditCategoryValidations";
import useFileAsBase64 from "./useFileAsBase64";
import useSubcategories from "./useSubcategories";
import useValidate from "./useValidate";

export default function useCreateOrEditCategory({
  isEditMode = false,
  handleSubmit = () => {},
}: {
  isEditMode?: boolean;
  handleSubmit?: () => void;
}) {
  const navigate = useNavigate();
  const [base64Strings, setBase64Strings] = useState<Base64WithProps[]>([]);
  const [category, setCategory] = useState<ICategory>({
    slug: "",
    categoryNameBg: "",
    categoryNameEn: "",
    selectedSubcategories: [],
    files: [],
    thumbnail: "",
  });
  const { convertFilesToBase64 } = useFileAsBase64({ setBase64Strings });

  const { subcategories } = useSubcategories();

  const {
    values,
    isValid,
    setBlur,
    setFiles,
    patchValues,
    handleChange,
    shouldShowError,
    handleMultiSelectChange,
  } = useValidate(category, setCategory, createOrEditCategoryValidationRules);

  const resetRef = useRef<() => void>(null);

  const clearFile = () => {
    resetRef.current?.();
  };

  const handleRemoveImage = (e: SyntheticEvent) => {
    e.stopPropagation();
    setFiles([]);
    setBase64Strings([]);
  };

  const handleFilesChange = (file: File | null, isMultiple: boolean) => {
    if (file) {
      const mappedFile = {
        id: crypto.randomUUID(),
        file: file,
      } as FilesWithProps;
      const filteredFile = [mappedFile].filter((file) =>
        SUPPORTED_IMAGE_MIME_TYPES.includes(file.file.type),
      );
      setFiles(filteredFile);
      convertFilesToBase64([mappedFile], isMultiple);
    }
  };

  const getCategoryFormData = (id?: string) => {
    const formData = new FormData();
    formData.append("slug", values.slug);
    formData.append("categoryNameBg", values.categoryNameBg);
    formData.append("categoryNameEn", values.categoryNameEn);
    formData.append(
      "selectedSubcategories",
      values.selectedSubcategories.join(","),
    );
    if (id) {
      formData.append("id", id);
    }
    if (values.files) {
      for (const file of values.files) formData.append("files", file.file);
    }
    formData.append("thumbnail", values.thumbnail);
    return formData;
  };

  const handleRemoveImageFromAPI = (e: SyntheticEvent) => {
    e.stopPropagation();
    setCategory((prev) => ({ ...prev, thumbnail: "" }));
  };

  const renderCategoryForm = () => {
    return (
      <>
        <h1>{isEditMode ? m.updateCategory() : m.createCategory()}</h1>

        <form>
          <Grid align="flex-start">
            <Grid.Col span={GridColSpan}>
              <TextInput
                required
                label={m.categoryNameEn()}
                placeholder={m.categoryNameEn()}
                value={values.categoryNameEn}
                onBlur={() => setBlur("categoryNameEn")}
                onChange={(e) => handleChange("categoryNameEn", e.target.value)}
                error={shouldShowError("categoryNameEn") || ""}
                errorProps={{ display: "block" }}
              />
            </Grid.Col>
            <Grid.Col span={GridColSpan}>
              <TextInput
                required
                label={m.categoryNameBg()}
                placeholder={m.categoryNameBg()}
                value={values.categoryNameBg}
                onBlur={() => setBlur("categoryNameBg")}
                onChange={(e) => handleChange("categoryNameBg", e.target.value)}
                error={shouldShowError("categoryNameBg")}
              />
            </Grid.Col>
            <Grid.Col span={GridColSpan}>
              <TextInput
                required
                label={m.slug()}
                placeholder={m.slug()}
                value={values.slug}
                onBlur={() => setBlur("slug")}
                onChange={(e) => handleChange("slug", e.target.value)}
                error={shouldShowError("slug")}
              />
            </Grid.Col>
            <Grid.Col span={GridColSpan}>
              <MultiSelect
                searchable
                label={m.subcategories()}
                placeholder={m.chooseSubcategory()}
                value={values.selectedSubcategories}
                onChange={(value) =>
                  handleMultiSelectChange("selectedSubcategories", value)
                }
                data={subcategories.map((subcategory) =>
                  createMultiSelectOption(
                    subcategory._id,
                    subcategory.name[getLocale() === "bg" ? "bg" : "en"],
                  ),
                )}
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <FileButton
                name="file"
                resetRef={resetRef}
                onChange={(file) => handleFilesChange(file, false)}
                accept={SUPPORTED_IMAGE_MIME_TYPES.join(",")}
              >
                {(props) => (
                  <Button color="pink" {...props}>
                    {m.uploadImage()}
                  </Button>
                )}
              </FileButton>
            </Grid.Col>
            {!!base64Strings.length && (
              <Grid.Col span={12}>
                <Group>
                  <Base64ImagePreview
                    base64={base64Strings[0]}
                    selectedFileAsThumbnail={base64Strings[0].name}
                    handleRemoveImage={(e) => {
                      handleRemoveImage(e);
                      clearFile();
                    }}
                  />
                </Group>
              </Grid.Col>
            )}
            {!!values.thumbnail && !values.files?.length && isEditMode && (
              <Grid.Col span={12}>
                <Group>
                  <ImageFromAPIPreview
                    imageUrl={values.thumbnail}
                    selectedFileAsThumbnail={values.thumbnail}
                    handleRemoveImageFromAPI={handleRemoveImageFromAPI}
                  />
                </Group>
              </Grid.Col>
            )}
            <Grid.Col span={12}>
              <FormNavigationActions
                isValid={isValid}
                isEditMode={isEditMode}
                handleSubmit={handleSubmit}
                cancelAction={() => navigate({ to: "/admin/categories" })}
              />
            </Grid.Col>
          </Grid>
        </form>
      </>
    );
  };

  return {
    patchValues,
    renderCategoryForm,
    getCategoryFormData,
  };
}
