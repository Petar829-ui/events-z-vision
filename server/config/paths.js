"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FRONTEND_DIST_PATH = exports.UPLOAD_ROOT_PATH = exports.PUBLIC_ROOT_PATH = void 0;
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Keep the original production location unless the deployment overrides it.
exports.PUBLIC_ROOT_PATH = path_1.default.resolve(process.env.PUBLIC_ROOT_PATH ||
    (process.env.NODE_ENV === "production"
        ? "/home/eventszv/public_html"
        : path_1.default.join(__dirname, "../../public")));
exports.UPLOAD_ROOT_PATH = path_1.default.resolve(process.env.UPLOAD_ROOT_PATH || exports.PUBLIC_ROOT_PATH);
exports.FRONTEND_DIST_PATH = path_1.default.resolve(process.env.FRONTEND_DIST_PATH || exports.PUBLIC_ROOT_PATH);
