import {
  Button,
  FileButton,
  Grid,
  Group,
  MultiSelect,
  NumberInput,
  Select,
  Text,
  TextInput,
} from "@mantine/core";
import { IconFileUpload } from "@tabler/icons-react";
import { SyntheticEvent, useState } from "react";
import {
  createMultiSelectOption,
  productInitialValues,
  sizeOrder,
  SUPPORTED_IMAGE_MIME_TYPES,
} from "~/common/constants";
import {
  Base64WithProps,
  FilesWithProps,
  Product,
  SelectOptionWithNullValues,
} from "~/common/types/common";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
import Base64ImagePreview from "../components/Base64ImagePreview/Base64ImagePreview";
import FormNavigationActions from "../components/FormNavigationActions/FormNavigationActions";
import ImageFromAPIPreview from "../components/ImageFromAPIPreview/ImageFromAPIPreview";
import InStockSwitch from "../components/InStockSwitch/InStockSwitch";
import TextEditor from "../components/TextEditor/TextEditor";
import { createOrEditProductValidations } from "../validations/createOrEditProductValidations";
import useCategories from "./useCategories";
import useFileAsBase64 from "./useFileAsBase64";
import useValidate from "./useValidate";

const productGridColSpan = { base: 12, sm: 6, md: 4, lg: 4 };
export default function useCreateOrUpdateProduct({
  isEditMode = false,
  handleSubmit,
  handleOnCancel,
}: {
  isEditMode?: boolean;
  handleSubmit: () => Promise<void>;
  handleOnCancel: () => Promise<void>;
}) {
  const [product, setProduct] = useState<Product>(productInitialValues);
  const [base64Strings, setBase64Strings] = useState<Base64WithProps[]>([]);
  const [selectedFileAsThumbnail, setSelectedFileAsThumbnail] = useState("");
  const { categories } = useCategories();
  const { convertFilesToBase64 } = useFileAsBase64({ setBase64Strings });
  const {
    values,
    isValid,
    setBlur,
    setFiles,
    patchValues,
    handleChange,
    shouldShowError,
    handleNumberInput,
    handleSelectChange,
    handleMultiSelectChange,
    shouldShowErrorWhenTouched,
  } = useValidate(
    product,
    setProduct,
    createOrEditProductValidations(
      isEditMode ? { skipFileValidation: true } : { skipFileValidation: false },
    ),
  );

  const handleSelectedThumbnailImage = (name: string) => {
    const mappedFiles = values.files.map((file) => {
      if (file.file.name === name) {
        setSelectedFileAsThumbnail(name);
        return { ...file, isThumbnail: true };
      }
      return { ...file, isThumbnail: false };
    });
    setFiles(mappedFiles);
    const mappedBase64Array = base64Strings.map((base64) => {
      return base64.name === name
        ? { ...base64, isThumbnail: true }
        : { ...base64, isThumbnail: false };
    });
    setBase64Strings(mappedBase64Array);
  };

  const handleRemoveImage = (e: SyntheticEvent, name: string) => {
    e.stopPropagation();
    const newFiles = values.files.filter((file) => file.file.name !== name);
    setFiles(newFiles);
    setBase64Strings((prev) => prev.filter((base64) => base64.name !== name));
    selectedFileAsThumbnail === name &&
      setSelectedFileAsThumbnail(newFiles[0]?.file.name ?? "");
  };

  const handleSelectedThumbnailImageFromAPI = (name: string) => {
    setSelectedFileAsThumbnail(name);
  };

  const handleRemoveImageFromAPI = (e: SyntheticEvent, name: string) => {
    e.stopPropagation();
    const newImagesUrlsFromAPI = values.imagesUrlsFromAPI.filter(
      (image) => image !== name,
    );
    setProduct((prev) => ({
      ...prev,
      imagesUrlsFromAPI: newImagesUrlsFromAPI,
    }));
    selectedFileAsThumbnail === name &&
      setSelectedFileAsThumbnail(
        newImagesUrlsFromAPI[0] ?? base64Strings[0]?.name ?? "",
      );
  };

  const getSubcategoryOptions = () => {
    if (!!categories.length) {
      const category = values.productCategory;
      const selectedCategory = categories.find(
        (c) => c._id === category.value!,
      );
      const subcategories = selectedCategory?.subcategories
        .filter((subcategory) => subcategory.isActive !== false)
        .map((subcategory) =>
          createMultiSelectOption(
            subcategory._id,
            subcategory.name[getLocale() === "bg" ? "bg" : "en"],
          ),
        );
      return subcategories ?? [];
    }
    return [];
  };

  const handleFilesChange = (files: File[]) => {
    const mappedFiles = files
      .map(
        (file, index) =>
          ({
            id: crypto.randomUUID(),
            file: file,
            isThumbnail: !selectedFileAsThumbnail && index === 0,
          }) as FilesWithProps,
      )
      .filter((file) => SUPPORTED_IMAGE_MIME_TYPES.includes(file.file.type));
    const isSelectedImage = mappedFiles.find((file) => file.isThumbnail);
    isSelectedImage && setSelectedFileAsThumbnail(isSelectedImage.file.name);
    const combinedFiles = [...values.files, ...mappedFiles];
    setFiles(combinedFiles);
    convertFilesToBase64(mappedFiles);
  };

  const getProductFormData = (id?: string) => {
    const formData = new FormData();
    if (id) {
      formData.append("id", id);
    }
    formData.append("productName", values.productName);
    formData.append("productCategory", values.productCategory.value!);
    formData.append("productSubcategory", values.productSubcategory.value!);
    formData.append("price", String(values.price));
    formData.append("description", values.description);
    formData.append("thumbnail", selectedFileAsThumbnail);
    formData.append("inStock", JSON.stringify({ inStock: values.inStock }));
    formData.append("sizes", values.sizes.join(","));
    if (values.files) {
      for (const file of values.files) formData.append("files", file.file);
    }
    if (
      isEditMode &&
      values.imagesUrlsFromAPI &&
      !!values.imagesUrlsFromAPI.length
    ) {
      for (const imageUrlFromAPI of values.imagesUrlsFromAPI)
        formData.append("imagesUrlsFromAPI", imageUrlFromAPI);
    }
    return formData;
  };

  const isEmptyFiles = isEditMode
    ? !values.files.length && !values.imagesUrlsFromAPI.length
    : false;

  const renderForm = () => (
    <>
      <h1>{isEditMode ? m.updateProduct() : m.createProduct()}</h1>

      <form>
        <Grid align="flex-start">
          <Grid.Col span={12}>
            <InStockSwitch
              inStock={values.inStock}
              handleSwitchChange={(e) =>
                handleChange("inStock", e.currentTarget.checked)
              }
            />
          </Grid.Col>

          <Grid.Col span={productGridColSpan}>
            <TextInput
              required
              value={values.productName}
              label={m.productName()}
              placeholder={m.productName()}
              onBlur={() => setBlur("productName")}
              onChange={(e) => handleChange("productName", e.target.value)}
              error={shouldShowError("productName")}
            />
          </Grid.Col>
          <Grid.Col span={productGridColSpan}>
            <Select
              required
              searchable
              label={m.category()}
              placeholder={m.chooseCategory()}
              value={values.productCategory.value}
              onBlur={() => setBlur("productCategory")}
              onChange={(_value, option) => {
                handleSelectChange(
                  "productCategory",
                  option ?? { value: null, label: null },
                );
                setProduct((prev) => ({
                  ...prev,
                  productSubcategory: {
                    value: null,
                    label: null,
                  } satisfies SelectOptionWithNullValues,
                }));
              }}
              data={categories
                .filter((category) => category.isActive !== false)
                .map((category) =>
                  createMultiSelectOption(
                    category._id,
                    category.name[getLocale() === "bg" ? "bg" : "en"],
                  ),
                )}
              error={shouldShowError("productCategory")}
            />
          </Grid.Col>
          <Grid.Col span={productGridColSpan}>
            <Select
              required
              searchable
              label={m.subcategory()}
              placeholder={m.chooseSubcategory()}
              onBlur={() => setBlur("productSubcategory")}
              value={values.productSubcategory.value}
              disabled={!values.productCategory.value}
              onChange={(_value, option) =>
                handleSelectChange(
                  "productSubcategory",
                  option ?? { value: null, label: null },
                )
              }
              data={getSubcategoryOptions()}
              error={shouldShowError("productSubcategory")}
            />
          </Grid.Col>
          <Grid.Col span={productGridColSpan}>
            <NumberInput
              min={0}
              decimalScale={2}
              fixedDecimalScale
              label={m.price()}
              value={values.price}
              placeholder={m.setPrice()}
              onBlur={() => setBlur("price")}
              onChange={(value) => handleNumberInput("price", value)}
            />
          </Grid.Col>

          <Grid.Col span={productGridColSpan}>
            <MultiSelect
              required
              searchable
              data={sizeOrder}
              label={m.sizes()}
              value={values.sizes}
              placeholder={m.chooseSizes()}
              onBlur={() => setBlur("sizes")}
              onChange={(value) => handleMultiSelectChange("sizes", value)}
              error={shouldShowError("sizes")}
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <TextEditor
              content={values.description}
              setContent={(content) => {
                setProduct((prev) => ({ ...prev, description: content }));
              }}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <FileButton
              multiple
              name="file"
              onChange={handleFilesChange}
              accept={SUPPORTED_IMAGE_MIME_TYPES.join(",")}
            >
              {(props) => (
                <Button color="pink" size="xl" fullWidth {...props}>
                  <Group justify="center">
                    <IconFileUpload stroke={2} />
                    {m.uploadImages()}
                  </Group>
                </Button>
              )}
            </FileButton>
            {(shouldShowErrorWhenTouched("files") || isEmptyFiles) && (
              <Text size="md" c={"red"}>
                {m["validationErrors.filesRequired"]()}
              </Text>
            )}
          </Grid.Col>
          {((!!values.files.length && !!base64Strings.length) ||
            !!values.imagesUrlsFromAPI.length) && (
            <Grid.Col span={12}>
              <Group>
                {isEditMode && (
                  <>
                    {values.imagesUrlsFromAPI.map((imageUrl) => (
                      <ImageFromAPIPreview
                        imageUrl={imageUrl}
                        key={crypto.randomUUID()}
                        selectedFileAsThumbnail={selectedFileAsThumbnail}
                        handleRemoveImageFromAPI={handleRemoveImageFromAPI}
                        handleSelectedThumbnailImageFromAPI={
                          handleSelectedThumbnailImageFromAPI
                        }
                      />
                    ))}
                  </>
                )}
                {base64Strings.map((base64) => (
                  <Base64ImagePreview
                    base64={base64}
                    key={crypto.randomUUID()}
                    handleRemoveImage={handleRemoveImage}
                    selectedFileAsThumbnail={selectedFileAsThumbnail}
                    handleSelectedThumbnailImage={handleSelectedThumbnailImage}
                  />
                ))}
              </Group>
            </Grid.Col>
          )}
          <FormNavigationActions
            isValid={isEditMode ? isValid && !isEmptyFiles : isValid}
            isEditMode={isEditMode}
            handleSubmit={handleSubmit}
            cancelAction={handleOnCancel}
          />
        </Grid>
      </form>
    </>
  );

  return {
    renderForm,
    patchValues,
    getProductFormData,
    setSelectedFileAsThumbnail,
  };
}
