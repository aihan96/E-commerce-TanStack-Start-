import { Button, Image, useMantineTheme } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { SyntheticEvent } from "react";
import { getImageUrl } from "~/common/constants";

export default function ImageFromAPIPreview({
  imageUrl,
  selectedFileAsThumbnail = "",
  handleRemoveImageFromAPI,
  handleSelectedThumbnailImageFromAPI = () => {},
}: {
  imageUrl: string;
  selectedFileAsThumbnail?: string;
  handleRemoveImageFromAPI: (e: SyntheticEvent, name: string) => void;
  handleSelectedThumbnailImageFromAPI?: (name: string) => void;
}) {
  const theme = useMantineTheme();
  return (
    <div style={{ position: "relative", cursor: "pointer" }}>
      <Image
        h={200}
        maw={400}
        radius="md"
        fit="contain"
        alt={imageUrl}
        src={getImageUrl(imageUrl)}
        onClick={() => handleSelectedThumbnailImageFromAPI(imageUrl)}
        style={
          selectedFileAsThumbnail === imageUrl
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
        onClick={(e) => handleRemoveImageFromAPI(e, imageUrl)}
      >
        <IconX stroke={2} />
      </Button>
    </div>
  );
}
