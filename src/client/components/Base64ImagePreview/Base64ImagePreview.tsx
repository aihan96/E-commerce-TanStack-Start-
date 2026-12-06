import { Button, Image, useMantineTheme } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { SyntheticEvent } from "react";
import { Base64WithProps } from "~/common/types/common";

export default function Base64ImagePreview({
  base64,
  selectedFileAsThumbnail = "",
  handleRemoveImage,
  handleSelectedThumbnailImage = () => {},
}: {
  base64: Base64WithProps;
  selectedFileAsThumbnail?: string;
  handleRemoveImage: (e: SyntheticEvent, name: string) => void;
  handleSelectedThumbnailImage?: (name: string) => void;
}) {
  const theme = useMantineTheme();
  return (
    <div style={{ position: "relative", cursor: "pointer" }}>
      <Image
        h={200}
        maw={400}
        radius="md"
        fit="contain"
        src={base64.file}
        onClick={() => handleSelectedThumbnailImage(base64.name)}
        style={
          selectedFileAsThumbnail === base64.name
            ? { border: `5px solid ${theme.colors.pink[9]}` }
            : { border: `5px solid transparent` }
        }
      />
      <Button
        p={1}
        size="xs"
        radius="xl"
        color="red"
        variant="filled"
        style={{
          position: "absolute",
          top: "-0.8rem",
          right: "-0.8rem",
        }}
        onClick={(e) => handleRemoveImage(e, base64.name)}
      >
        <IconX stroke={2} />
      </Button>
    </div>
  );
}
