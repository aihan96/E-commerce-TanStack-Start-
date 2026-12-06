import { Image } from "@mantine/core";
import React, { useEffect, useRef, useState } from "react";
import classes from "./ImageMagnifier.module.css";
import { useWindowEvent } from "@mantine/hooks";
import { getImageUrl } from "~/common/constants";

interface ImageMagnifierProps {
  imageName: string;
  alt: string;
}

export default function ImageMagnifier({
  imageName,
  alt,
}: ImageMagnifierProps) {
  const imageUrl = getImageUrl(imageName);

  const [magnifiedStyles, setMagnifiedStyles] = useState({ opacity: "0" });
  const [magnifiedImageSize, setMagnifiedImageSize] = useState({
    width: "0px",
    height: "0px",
  });

  const originalImageRef = useRef<HTMLImageElement>(null);

  const resizeMagnifiedImageSize = () => {
    if (originalImageRef?.current) {
      const { width, height } =
        originalImageRef.current.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setMagnifiedImageSize({
          width: `${width * 2}px`,
          height: `${height * 2}px`,
        });
      }
    }
  };

  useEffect(() => {
    const image = originalImageRef.current;
    if (!image) return;

    resizeMagnifiedImageSize();

    const observer = new ResizeObserver(resizeMagnifiedImageSize);
    observer.observe(image);
    return () => observer.disconnect();
  }, [imageUrl]);

  useWindowEvent("resize", resizeMagnifiedImageSize);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const styles = {
      top: `-${y}px`,
      left: `-${x}px`,
      opacity: "1",
    };
    setMagnifiedStyles(styles);
  };

  const handleMouseLeave = () => {
    setMagnifiedStyles((prev) => ({
      ...prev,
      opacity: "0",
    }));
  };

  return (
    <div
      className={classes.ImageContainer}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <Image
        src={imageUrl}
        alt={alt}
        className={classes.mainImage}
        ref={originalImageRef}
        onLoad={resizeMagnifiedImageSize}
      />
      <Image
        style={{ ...magnifiedStyles, ...magnifiedImageSize }}
        src={imageUrl}
        alt={alt}
        className={classes.magnifiedImage}
      />
    </div>
  );
}
