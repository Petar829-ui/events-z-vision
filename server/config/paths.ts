import path from "path";
import dotenv from "dotenv";

dotenv.config();

// Keep the original production location unless the deployment overrides it.
export const PUBLIC_ROOT_PATH = path.resolve(
    process.env.PUBLIC_ROOT_PATH ||
    (process.env.NODE_ENV === "production"
        ? "/home/eventszv/public_html"
        : path.join(__dirname, "../../public"))
);

export const UPLOAD_ROOT_PATH = path.resolve(
    process.env.UPLOAD_ROOT_PATH || PUBLIC_ROOT_PATH
);

export const FRONTEND_DIST_PATH = path.resolve(
    process.env.FRONTEND_DIST_PATH || PUBLIC_ROOT_PATH
);
