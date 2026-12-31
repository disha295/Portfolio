// Runs object detection on the visitor's photo, off the main thread. Model and runtime are served from this site.
import { env, pipeline, RawImage } from "@huggingface/transformers";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false; // Normal HTTP caching is enough
env.localModelPath = "/models/";
env.backends.onnx.wasm.wasmPaths = {
  mjs: "/wasm/ort-wasm-simd-threaded.mjs",
  wasm: "/wasm/ort-wasm-simd-threaded.wasm",
};
env.backends.onnx.wasm.numThreads = 1;

// The app answers missing files with its HTML page, so report those as missing (the model has no tokenizer files)
let init = {};
env.fetch = async (url, options) => {
  const res = await fetch(url, { ...options, ...init });
  return res.headers.get("content-type")?.includes("text/html") ? new Response(null, { status: 404 }) : res;
};

let detector = null;

const create = () =>
  pipeline("object-detection", "Xenova/yolos-tiny", {
    dtype: "q8",
    device: "wasm",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file.endsWith(".onnx")) self.postMessage({ type: "progress", percent: Math.round(p.progress) });
    },
  });

const load = () => {
  detector ??= create()
    .catch(() => {
      // Private windows can refuse to cache a file this big, which aborts the download: retry uncached
      init = { cache: "no-store" };
      return create();
    })
    .catch((e) => {
      detector = null;
      throw e;
    });
  return detector;
};

self.onmessage = async ({ data: { id, blob } }) => {
  try {
    const run = await load();
    self.postMessage({ type: "running", id });
    const image = await RawImage.fromBlob(blob);
    const start = performance.now();
    const out = await run(image, { threshold: 0.3, percentage: true });
    const found = out
      .map((d) => ({ label: d.label, score: d.score, box: [d.box.xmin, d.box.ymin, d.box.xmax, d.box.ymax] }))
      .sort((a, b) => b.score - a.score);
    self.postMessage({ type: "done", id, found, ms: Math.round(performance.now() - start) });
  } catch (e) {
    self.postMessage({ type: "error", id, message: String(e?.message ?? e) });
  }
};
