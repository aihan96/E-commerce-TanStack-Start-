import { Carousel } from "@mantine/carousel";
import { Badge, Grid, Image, Text } from "@mantine/core";
import { Link } from "@tanstack/react-router";
import { CURRENCY, getImageUrl, toFixed } from "~/common/constants";
import { IPaginatedProductsResponse } from "~/server/types/common";
import classes from "./styles.module.css";
import CategoryPlaceholder from "/images/placeholder-category.jpg";

export default function ProductsCarousel({
  products,
  handleLinkClick = () => {},
}: {
  products: IPaginatedProductsResponse["products"];
  handleLinkClick?: () => void;
}) {
  return (
    !!products.length && (
      <Grid.Col span={{ base: 12 }}>
        <Carousel
          emblaOptions={{
            loop: true,
            dragFree: false,
            align: "start",
            slidesToScroll: 1,
            // withIndicators: true
          }}
          slideSize={{
            base: "100%",
            xs: "50%",
            sm: "50%",
            md: "33.333333%",
            xl: "25%",
          }}
          slideGap={{ base: "sm", xs: "md", lg: "lg" }}
        >
          {products.map((product) => {
            const productImage =
              product.thumbnail || product.imagesUrlsFromAPI[0];

            return (
              <Carousel.Slide key={crypto.randomUUID()}>
                <Link
                  onClick={handleLinkClick}
                  to={`/product/$id`}
                  params={{ id: product._id }}
                  className={classes.Link}
                >
                  <div>
                    <Image
                      radius={"sm"}
                      fit="cover"
                      h={"300"}
                      src={
                        productImage
                          ? getImageUrl(productImage)
                          : CategoryPlaceholder
                      }
                    />
                  </div>
                  <Text truncate="end" fz={"h3"}>
                    {product.productName}
                  </Text>
                </Link>
                <Badge radius={"sm"} p={"sm"} fz={"h5"} color="pink">
                  {toFixed(product.price)} {CURRENCY}
                </Badge>
              </Carousel.Slide>
            );
          })}
        </Carousel>
      </Grid.Col>
    )
  );
}
