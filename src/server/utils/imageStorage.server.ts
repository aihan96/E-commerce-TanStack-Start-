import path from "node:path";

export const getImageStorageDirectory = () =>
  import.meta.env.PROD
    ? "/var/www/uploads"
    : path.join(process.cwd(), "local-storage");
