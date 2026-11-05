// esbuild --inject shim: the server is bundled as CommonJS, where import.meta.url
// does not exist. Bundled pdf-parse needs it to find @napi-rs/canvas and its worker.
import { pathToFileURL } from "node:url";

export const importMetaUrl = pathToFileURL(__filename).href;
