import init, * as wasm from "./omnizip_wasm.js";

export default init;
export * from "./omnizip_wasm.js";

export const extraction = {
  detect: wasm.extraction_detect,
  extract: wasm.extraction_extract,
  extractRecursive: wasm.extraction_extract_recursive,
};
