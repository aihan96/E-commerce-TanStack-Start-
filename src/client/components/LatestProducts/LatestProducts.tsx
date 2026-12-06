import LinkWithIcon from "~/client/components/LinkWithIcon/LinkWithIcon";
import ParallaxImage from "~/client/components/ParallaxImage/ParallaxImage";
import { DEFAULT_PAGE_SIZE, PUBLIC_IMAGES_URL } from "~/common/constants";
import { m } from "~/paraglide/messages";
import classes from "./LatestProducts.module.css";

export default function LatestProducts() {
  return (
    <div className={classes.latestProductsContainer}>
      <ParallaxImage
        backgroundImageUrl={`${PUBLIC_IMAGES_URL}Modeling_New_1792x1024.jpg`}
        height="45vh"
        offsetMultiplier={-2}
      />
      <div className={classes.overlayCenter}>
        <div className={classes.text}>{m.latestProducts()}</div>
        <div>
          <LinkWithIcon
            navigationProps={{
              link: "/products",
              label: "shopnow",
              search: {
                page: 1,
                size: DEFAULT_PAGE_SIZE,
                sort: { sortKey: "createdAt", order: "desc" },
              },
              filter: [],
            }}
            buttonProps={{ variant: "gradient" }}
          />
        </div>
      </div>
    </div>
  );
}
