import { Grid, Image } from "@mantine/core";
import LinkWithIcon from "~/client/components/LinkWithIcon/LinkWithIcon";
import { DEFAULT_PAGE_SIZE, getImageUrl } from "~/common/constants";
import { getLocalizedName } from "~/common/localization/names";
import { STOREFRONT_PRODUCT_FILTER_KEYS } from "~/common/filters/storefrontProductFilterKeys";
import { PaginationOperators } from "~/common/types/common";
import { getLocale } from "~/paraglide/runtime";
import { ICategoriesResponse } from "~/server/types/common";
import classes from "./CategoryItem.module.css";
import CategoryPlaceholder from "/images/placeholder-category.jpg";

export default function CategoryItem({
  category,
}: {
  category: ICategoriesResponse["categories"][number];
}) {
  return (
    <Grid.Col
      className={classes.categoryContainer}
      span={{ base: 12, xs: 6, sm: 6, md: 3 }}
    >
      <div className={classes.imageWrapper}>
        <Image
          h={"100%"}
          fit="cover"
          src={
            !!category.thumbnail
              ? getImageUrl(category.thumbnail)
              : CategoryPlaceholder
          }
        />
      </div>
      <div className={classes.categoryLink}>
        <LinkWithIcon
          navigationProps={{
            link: "/products",
            label: "shopnow",
            search: {
              page: 1,
              size: DEFAULT_PAGE_SIZE,
              sort: { sortKey: "createdAt", order: "desc" },
            },
            filter: [
              {
                filterKey: STOREFRONT_PRODUCT_FILTER_KEYS.CATEGORY_SLUG,
                value: category.slug,
                operator: PaginationOperators.EQUALS,
              },
            ],
          }}
          customLabel={getLocalizedName(category.name, getLocale())}
          buttonProps={{ fullWidth: true, variant: "gradient" }}
        />
      </div>
    </Grid.Col>
  );
}
