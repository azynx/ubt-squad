// pdf-parse is bundled into dist/server.cjs, and at runtime it loads its PDF worker
// from "./pdf.worker.mjs" next to that file. Copy the worker so production does not
// need pdf-parse (and its 57 MB of extra packages) installed.
import { copyFileSync } from "node:fs";

copyFileSync("node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs", "dist/pdf.worker.mjs");
console.log("copied pdf.worker.mjs to dist/");
