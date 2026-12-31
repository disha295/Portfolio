import data from "../data/vectors.json";

const unpack = (b64) => {
  const bytes = Int8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return Array.from({ length: bytes.length / data.dim }, (_, i) => {
    const row = Array.from(bytes.subarray(i * data.dim, (i + 1) * data.dim));
    const len = Math.hypot(...row);
    return row.map((v) => v / len);
  });
};

// Real bge-small-en-v1.5 embeddings, computed once at build time and compared live in the browser.
export const evidence = { ids: data.evidence.ids, vecs: unpack(data.evidence.v) };
export const questions = { text: data.questions.text, vecs: unpack(data.questions.v) };
export const products = { vecs: unpack(data.products.v) };
export const needs = { text: data.needs.text, vecs: unpack(data.needs.v) };
export const cosine = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
