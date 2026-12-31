import { useCallback, useEffect, useRef, useState } from "react";
import detections from "../data/detections.json";
import useInView from "../interaction/useInView";
import useReducedMotion from "../components/study/useReducedMotion";
import { Slider, choice } from "../components/study/Study";

const canUpload = !import.meta.env.VITE_REVIEW;

// Headline and notes are my reading of each photo next to what the model said.
const photos = [
  {
    key: "bb-photo-traditional-scanner",
    name: "Scanner",
    alt: "A person in a safety vest next to a scanner on a tripod in an office corridor",
    head: "An off-the-shelf model is 87% sure this is a parking meter.",
    text: "It is a laser scanner. That is why building sites need their own detector, and why I led model selection for one.",
    wrong: { "parking meter": "This is a laser scanner." },
  },
  {
    key: "still-crew",
    name: "Plant room",
    alt: "People in hard hats and vests walking past large equipment, with data lines drawn over the frame",
    head: "It found a train indoors.",
    wrong: { train: "Not a train. Building equipment." },
  },
  { key: "still-room", name: "Room", alt: "A person wearing the helmet and a safety vest looking around a room", head: "One corner, a pile of chair boxes." },
  { key: "still-survey", name: "Survey", alt: "Two people in white hard hats using a survey level on a building site", head: "Two people. It boxed them again and again." },
  { key: "bb-photo-corridor-walk", name: "Corridor", alt: "A person in a safety vest walking down a corridor", head: "One person. It got this right." },
  { key: "disha-1", name: "Me", alt: "Me holding a fluffy cream colored dog", head: "Me and a dog. Both right." },
].map((p) => ({ ...p, src: `/media/${p.key}.webp`, ...detections[p.key] }));

const pct = (v) => `${v * 100}%`;
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

// Shrink big photos before they go to the model
const shrink = async (file) => {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k));
  c.height = Math.max(1, Math.round(bmp.height * k));
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const blob = await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("Could not read that image."))), "image/jpeg", 0.92));
  return { blob, w: c.width, h: c.height };
};

const VisionDemo = () => {
  const [pick, setPick] = useState(0);
  const [mine, setMine] = useState(null);
  const [min, setMin] = useState(0.5);
  const [hot, setHot] = useState(null);
  const [locked, setLocked] = useState(0);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [root, seen] = useInView({ threshold: 0.15 });
  const reduced = useReducedMotion();
  const worker = useRef(null);
  const job = useRef(0);
  const url = useRef(null);

  const photo = pick === "mine" && mine ? mine : photos[pick] ?? photos[0];
  const shown = photo.found.map((d, i) => ({ ...d, i })).filter((d) => d.score >= min);
  const total = photo.found.length;
  const lowRes = photo.key?.startsWith("bb-photo-");
  const count = reduced ? total : locked;

  // Boxes lock on one at a time, highest score first
  useEffect(() => {
    if (!seen || reduced || locked >= total) return;
    const t = setTimeout(() => setLocked((n) => n + 1), locked ? 260 : 500);
    return () => clearTimeout(t);
  }, [seen, reduced, locked, total]);

  const choose = (next) => {
    setPick(next);
    setLocked(0);
    setHot(null);
  };

  const run = useCallback(async (file) => {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) return setError("That file is not an image.");
    const id = ++job.current;
    setStatus("Reading your photo");
    try {
      const { blob, w, h } = await shrink(file);
      if (id !== job.current) return;
      if (!worker.current) worker.current = new Worker(new URL("./vision.worker.js", import.meta.url), { type: "module" });
      const fail = (message) => {
        setStatus(null);
        setError(`The model did not run. ${message}`);
      };
      worker.current.onerror = () => {
        worker.current?.terminate();
        worker.current = null;
        fail("Try again, or use another browser.");
      };
      worker.current.onmessage = ({ data }) => {
        if (data.type === "progress") return setStatus(`Downloading model ${data.percent}%`);
        if (data.id !== job.current) return;
        if (data.type === "running") return setStatus("Looking at your photo");
        if (data.type === "error") return fail(data.message);
        URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(blob);
        setMine({ name: "Yours", alt: "Your photo", src: url.current, w, h, found: data.found, ms: data.ms });
        setStatus(null);
        choose("mine");
      };
      setStatus("Loading the model");
      worker.current.postMessage({ id, blob });
    } catch {
      setStatus(null);
      setError("Could not read that image. Try a JPG or PNG.");
    }
  }, []);

  useEffect(
    () => () => {
      job.current += 1;
      worker.current?.terminate();
      worker.current = null;
      URL.revokeObjectURL(url.current);
    },
    []
  );

  useEffect(() => {
    if (!canUpload || !seen) return;
    const paste = (e) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) run(file);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  }, [seen, run]);

  const drop = canUpload
    ? {
        onDragOver: (e) => {
          e.preventDefault();
          setDragging(true);
        },
        onDragLeave: () => setDragging(false),
        onDrop: (e) => {
          e.preventDefault();
          setDragging(false);
          run(e.dataTransfer.files[0]);
        },
      }
    : {};

  // A label is left off when a stronger box already has one in the same spot
  const labelled = [];
  for (const d of shown) {
    if (!labelled.some((o) => Math.abs(o.box[0] - d.box[0]) < 0.09 && Math.abs(o.box[1] - d.box[1]) < 0.07)) labelled.push(d);
  }

  const active = (i) => ({
    onPointerEnter: () => setHot(i),
    onPointerLeave: () => setHot(null),
    onFocus: () => setHot(i),
    onBlur: () => setHot(null),
    onClick: () => setHot(i),
  });

  return (
    <div ref={root} {...drop} className="gutter mt-6">
      <ul className="mb-4 flex flex-wrap gap-x-6" aria-label="Choose a photo">
        {[...photos, ...(mine ? [mine] : [])].map((p, i) => {
          const key = i < photos.length ? i : "mine";
          return (
            <li key={key}>
              <button type="button" onClick={() => choose(key)} aria-pressed={pick === key} className={choice(pick === key)}>
                {p.name}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="min-w-0">
          <div
            className={`relative ${dragging ? "outline-dashed outline-2 outline-offset-4 outline-accentText" : ""}`}
            style={{ width: `min(100%, calc(84svh * ${photo.w / photo.h})${lowRes ? ", 900px" : ""})`, aspectRatio: `${photo.w} / ${photo.h}` }}
          >
            <img src={photo.src} alt={photo.alt} className="block h-full w-full rounded-xl" />
            {photo.found.map((d, i) => {
              const [x0, y0, x1, y1] = d.box.map((v) => Math.min(1, Math.max(0, v)));
              const on = d.score >= min && i < count;
              const note = photo.wrong?.[d.label];
              const label = hot === i || labelled.some((o) => o.i === i);
              return (
                <button
                  type="button"
                  key={`${photo.src}${i}`}
                  className={`absolute min-h-[44px] min-w-[44px] transition-opacity duration-300 ${on ? "" : "pointer-events-none invisible opacity-0"} ${note ? "border-[3px] border-accentText" : "border-[1.5px] border-white"}`}
                  aria-label={`${d.label}, score ${two(d.score)}${note ? `. Wrong: ${note}` : ""}`}
                  {...active(i)}
                  style={{
                    left: pct(x0),
                    top: pct(y0),
                    width: pct(x1 - x0),
                    height: pct(y1 - y0),
                    zIndex: hot === i ? 20 : note ? 10 : total - i,
                    filter: "drop-shadow(0 0 1.5px rgb(0 0 0 / 0.7))",
                    ...(hot === i && { backgroundColor: "rgb(var(--accent) / 0.2)" }),
                  }}
                >
                  {label && (
                    <span className={`absolute top-0 whitespace-nowrap bg-ink px-1.5 text-label text-paper ${x0 > 0.6 ? "right-0" : "left-0"} ${shown.length > 4 && hot !== i ? "max-sm:hidden" : ""}`}>
                      {d.label} {two(d.score)}
                    </span>
                  )}
                  {note && (
                    <span className={`absolute w-max max-w-[13rem] bg-paper px-2 py-1 text-left text-label font-semibold text-ink ${x0 > 0.6 ? "right-1" : "left-0"} ${y1 > 0.8 ? "bottom-2" : "top-full mt-2"}`}>
                      {note}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold" aria-live="polite">
            {pick === "mine" && mine ? `Your photo, read in ${mine.ms} ms.` : photo.head}
          </h3>
          {photo.text && <p className="mt-3 text-stone">{photo.text}</p>}

          <Slider className="mt-6" label="Confidence threshold" shown={two(min)} min="0.5" max="0.99" step="0.01" value={min} onChange={(e) => setMin(Number(e.target.value))} />
          <p className="text-label text-stone" aria-live="polite">
            {shown.length} {shown.length === 1 ? "object" : "objects"} at {two(min)} or higher
          </p>

          <ul tabIndex={0} aria-label="Objects the model named" className="mt-3 max-h-64 overflow-y-auto">
            {shown.map((d) => (
              <li key={d.i}>
                <button type="button" {...active(d.i)} className={`flex min-h-[44px] w-full items-center justify-between gap-3 border-t border-line text-left active:opacity-55 ${hot === d.i ? "font-semibold" : ""}`}>
                  <span>
                    {d.label}
                    {photo.wrong?.[d.label] && <span className="ml-3 text-accentText">wrong</span>}
                  </span>
                  <span className="tabular-nums text-stone">{two(d.score)}</span>
                </button>
              </li>
            ))}
          </ul>

          {canUpload && (
            <div className="mt-6">
              <label className={`tl focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-4 ${status ? "pointer-events-none opacity-60" : ""}`}>
                Try your own photo
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={!!status}
                  onChange={(e) => {
                    run(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="text-label text-stone">Downloads about 25 MB once. Your photo stays in your browser. You can also drop or paste it here.</p>
              <p role="status" className="mt-2 text-label text-accentText">{status}</p>
              {error && <p role="alert" className="mt-2 text-label text-accentText">{error}</p>}
            </div>
          )}

          <p className="mt-6 text-label text-stone">
            {pick === "mine" ? "Run live in your browser. " : "Boxes on these six photos were computed ahead of time. "}
            Model: YOLOS-tiny, trained on everyday objects. This is not my construction model.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VisionDemo;
