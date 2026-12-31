// Runs the embedding model off the main thread. Everything is served from this site:
// the model from /models, the ONNX runtime from /wasm. Remote downloads are switched off.
import { env, pipeline } from "@huggingface/transformers";
import { EMBED_MODEL } from "./engine";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false; // Normal HTTP caching is enough
env.localModelPath = "/models/";
env.backends.onnx.wasm.wasmPaths = {
  mjs: "/wasm/ort-wasm-simd-threaded.mjs",
  wasm: "/wasm/ort-wasm-simd-threaded.wasm",
};
env.backends.onnx.wasm.numThreads = 1;

let extractor = null;

const create = () =>
  pipeline("feature-extraction", EMBED_MODEL, {
    dtype: "q8",
    device: "wasm",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file.endsWith(".onnx")) self.postMessage({ type: "progress", percent: Math.round(p.progress) });
    },
  });

const load = () => {
  extractor ??= create()
    .catch(() => {
      // Private windows can refuse to cache a file this big, which aborts the download: retry uncached
      env.fetch = (url, options) => fetch(url, { ...options, cache: "no-store" });
      return create();
    })
    .catch((e) => {
      extractor = null;
      throw e;
    });
  return extractor;
};

self.onmessage = async ({ data: { id, lines, corpus } }) => {
  try {
    const run = await load();
    const embed = async (texts) => (await run(texts, { pooling: "cls", normalize: true })).tolist();
    self.postMessage({ type: "done", id, vecs: { lines: await embed(lines), corpus: await embed(corpus) } });
  } catch (e) {
    self.postMessage({ type: "error", id, message: String(e?.stack ?? e) });
  }
};
