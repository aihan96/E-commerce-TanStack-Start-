import { useWindowScroll, useThrottledState } from "@mantine/hooks";
import classes from "./ParallaxImage.module.css";
import { useEffect } from "react";

type BackgroundPositionKeyword =
  | "top left"
  | "top center"
  | "top right"
  | "center left"
  | "center center"
  | "center"
  | "center right"
  | "bottom left"
  | "bottom center"
  | "bottom right";

export default function ParallaxImage({
  backgroundImageUrl,
  backgroundPosition = "top center",
  offsetMultiplier = 1,
  height = "50vh",
}: {
  backgroundImageUrl: string;
  backgroundPosition?: BackgroundPositionKeyword;
  offsetMultiplier?: number;
  height?: string;
}) {
  const [scroll] = useWindowScroll();
  const [throttledValue, setThrottledValue] = useThrottledState(
    scroll.y * offsetMultiplier,
    16 // Throttle the scroll event to roughly 60 FPS (16ms)
  );

  useEffect(() => {
    setThrottledValue(scroll.y * offsetMultiplier);
  }, [scroll.y]);

  return (
    <div
      className={classes.parallaxImage}
      style={{
        backgroundImage: `url(${backgroundImageUrl})`,
        height,
        backgroundPosition,
        backgroundPositionY: `${throttledValue}px`,
      }}
    />
  );
}
