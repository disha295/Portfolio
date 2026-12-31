import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
// The Match serves its own ONNX runtime from /wasm, so drop the second 28 MB copy the library bundles
const dropBundledWasm = {
  name: "drop-bundled-wasm",
  enforce: "post",
  generateBundle(_, bundle) {
    for (const file of Object.keys(bundle)) if (/ort-wasm.*\.wasm$/.test(file)) delete bundle[file];
  },
};

export default defineConfig({
  plugins: [react(), dropBundledWasm],
  build: {
    outDir: "dist", // Make sure the output directory is correct (this should be 'dist')
  },
  base: "/",
});
