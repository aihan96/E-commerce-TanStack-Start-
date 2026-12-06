import { setResponseStatus } from "@tanstack/react-start/server";
import fs from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { SUPPORTED_IMAGE_MIME_TYPES } from "~/common/constants";
import { FileWithGeneratedName } from "../types/common";
import { generalInternalServerError } from "./errorObject.server";
import { getImageStorageDirectory } from "./imageStorage.server";

const MAX_IMAGE_DIMENSION = 2560;

const compressImage = async (buffer: Buffer, fileType: string) => {
  const image = sharp(buffer);
  const { format, pages } = await image.metadata();
  const expectedFormat = fileType === "image/png" ? "png" : "jpeg";

  if (format !== expectedFormat) return null;
  if (pages && pages > 1) return buffer;

  const resizedImage = image
    .rotate()
    .resize({
      width: MAX_IMAGE_DIMENSION,
      height: MAX_IMAGE_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    });
  const compressedBuffer =
    format === "jpeg"
      ? await resizedImage.jpeg({ quality: 82, mozjpeg: true }).toBuffer()
      : await resizedImage
          .png({ compressionLevel: 9, effort: 10 })
          .toBuffer();

  return compressedBuffer.length < buffer.length ? compressedBuffer : buffer;
};

export const uploadHandler = async (files: File[]) => {
  try {
    // Limit the max size to 10MB
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    /**
     console.log(
        "🚀 ~ uploadHandler ~ import.meta.env.PROD:",
        import.meta.env.PROD,
      ); -> false
      console.log(
        "🚀 ~ uploadHandler ~ import.meta.env.DEV:",
        import.meta.env.DEV,
      ); -> true
      console.log(
        "🚀 ~ uploadHandler ~ process.env.NODE_ENV:",
        process.env.NODE_ENV,
        ); -> development
        */

    const STORAGE_PATH = getImageStorageDirectory();

    for (const file of files) {
      // 1. Validate File Size
      if (file.size > MAX_SIZE) {
        return generalInternalServerError("CPFUF", 500);
      }

      // 2. Validate Extension
      const extension = file.type;
      if (!SUPPORTED_IMAGE_MIME_TYPES.includes(extension)) {
        return generalInternalServerError("CPFUF", 500);
      }

      // 3. Ensure directory exists
      await mkdir(STORAGE_PATH, { recursive: true });

      const filePath = join(STORAGE_PATH, file.name);

      // 5. Write to local disk
      const buffer = Buffer.from(await file.arrayBuffer());
      const compressedBuffer = await compressImage(buffer, file.type);
      if (!compressedBuffer) {
        return generalInternalServerError("CPFUF", 500);
      }
      await writeFile(filePath, compressedBuffer);
    }
  } catch (error) {
    console.log("🚀 ~ uploadHandler ~ error:", error);
    return generalInternalServerError("CPFUF", 500);
  }
};

export const deleteFile = async (fileName: string) => {
  try {
    const STORAGE_PATH = getImageStorageDirectory();
    const filePath = join(STORAGE_PATH, fileName);

    try {
      await fs.promises.unlink(filePath);
    } catch (unlinkError: any) {
      if (unlinkError.code !== "ENOENT") {
        throw unlinkError; // rethrow real errors (permissions, etc.)
      }
      // file didn't exist — treat as already deleted, keep going
    }

    setResponseStatus(200);
    return { isDeleteSuccess: true };
  } catch (error) {
    console.log("🚀 ~ deleteFile ~ error:", error);
    return generalInternalServerError("DFF", 500, { isDeleteSuccess: false });
  }
};

export const generateFileWithUniqueName = (
  file: File,
  thumbnail: string = "",
): FileWithGeneratedName => {
  const originalName = file.name;
  const extension = file.name.split(".").pop();
  const storedName = `${crypto.randomUUID()}.${extension}`;

  const renamedFile = new File([file], storedName, {
    type: file.type,
    lastModified: file.lastModified,
  });

  return Object.assign(renamedFile, {
    storedName: storedName,
    isThumbnail: originalName === thumbnail,
  });
};

export const deleteArrayOfImages = async (names: string[]) => {
  const deletePromises = names.map((name) => deleteFile(name));
  const deleteResponses = await Promise.all(deletePromises);
  return deleteResponses.every((response) => response.isDeleteSuccess);
};
