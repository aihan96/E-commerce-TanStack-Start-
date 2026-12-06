import { createFileRoute } from "@tanstack/react-router";
import { readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { SUPPORTED_IMAGE_FORMATS } from "~/common/constants";
import { getImageStorageDirectory } from "~/server/utils/imageStorage.server";

export const Route = createFileRoute("/api/images/$filename")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { filename } = params;
        const extension = extname(filename).toLowerCase();
        const imageFormat = SUPPORTED_IMAGE_FORMATS.find(({ extensions }) =>
          extensions.some(
            (supportedExtension) => supportedExtension === extension,
          ),
        );

        if (
          !imageFormat ||
          filename !== basename(filename) ||
          filename.includes("\\") ||
          filename.includes("\0")
        ) {
          return new Response("Not found", { status: 404 });
        }

        let image: Buffer;
        try {
          image = await readFile(join(getImageStorageDirectory(), filename));
        } catch (error) {
          if (
            error instanceof Error &&
            "code" in error &&
            (error.code === "ENOENT" || error.code === "ENOTDIR")
          ) {
            return new Response("Not found", { status: 404 });
          }
          throw error;
        }

        return new Response(new Uint8Array(image), {
          headers: {
            "Cache-Control": "public, max-age=3600",
            "Content-Length": String(image.byteLength),
            "Content-Type": imageFormat.contentType,
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
