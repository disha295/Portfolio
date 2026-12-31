import { useEffect, useMemo, useRef, useState } from "react";
import flight from "../../data/mh02.json";
import { run, score, summarize } from "../../data/snippets";
import useInView from "../../interaction/useInView";
import useReducedMotion from "../../components/study/useReducedMotion";
import CodePane from "./CodePane";
import { apply, rmse, umeyama } from "./umeyama";

const GT = flight.map((p) => p.slice(1));
const DT = flight[1][0] - flight[0][0];
const END = flight[flight.length - 1][0];
const SPEED = 8;

// The simulated estimate: smooth drift added to the truth, then expressed in another frame.
const simulate = (amount) => {
  const [yaw, tip] = [1.1, 0.16];
  const R = [
    [Math.cos(yaw), -Math.sin(yaw) * Math.cos(tip), Math.sin(yaw) * Math.sin(tip)],
    [Math.sin(yaw), Math.cos(yaw) * Math.cos(tip), -Math.cos(yaw) * Math.sin(tip)],
    [0, Math.sin(tip), Math.cos(tip)],
  ];
  return flight.map(([t, ...p]) => {
    const k = amount * (0.35 + (0.65 * t) / END);
    const off = [Math.sin(t / 13 + 1), Math.cos(t / 17), 0.4 * Math.sin(t / 7)];
    const q = apply(R, p.map((v, i) => v + k * off[i]));
    return [q[0] + 2, q[1] + 1, q[2] + 1.8];
  });
};

// Part way through an alignment: a fraction f of the rotation, about the path's centre.
const partial = ({ R, from, to }, points, f) => {
  const angle = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)));
  const axis = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]].map((v) => v / (2 * Math.sin(angle) || 1));
  const [c, s] = [Math.cos(angle * f), Math.sin(angle * f)];
  const [x, y, z] = axis;
  const Rf = [
    [c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s],
    [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s],
    [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)],
  ];
  return points.map((p) => {
    const q = apply(Rf, [p[0] - from[0], p[1] - from[1], p[2] - from[2]]);
    return q.map((v, i) => v + from[i] + (to[i] - from[i]) * f);
  });
};

const SlamFlight = () => {
  const [drift, setDrift] = useState(0.15);
  const [aligned, setAligned] = useState(false);
  const [settled, setSettled] = useState(false);
  const [tab, setTab] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const still = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.1 });
  const host = useRef(null);
  const scene = useRef(null);
  const clock = useRef(null);
  const view = useRef({ yaw: -0.6, pitch: 0.62, t: 20, f: 0, dirty: true, step: 0 });

  const sim = useMemo(() => {
    const raw = simulate(drift);
    const fit = umeyama(raw, GT);
    const done = raw.map((p) => apply(fit.R, p).map((v, i) => v + fit.t[i]));
    const errors = done.map((p, i) => Math.hypot(p[0] - GT[i][0], p[1] - GT[i][1], p[2] - GT[i][2]));
    return { raw, fit, done, errors, max: Math.max(...errors), rmse: rmse(done, GT), unaligned: rmse(raw, GT) };
  }, [drift]);

  useEffect(() => {
    let live = true;
    let made;
    let watch;
    const v = view.current;
    import("./slamScene")
      .then(({ createScene }) => {
        if (!live) return;
        made = createScene(host.current, GT);
        scene.current = made;
        watch = new MutationObserver(() => (v.dirty = true));
        watch.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
        addEventListener("resize", resize);
        setReady(true);
      })
      .catch(() => live && setFailed(true));
    const resize = () => (v.dirty = true);
    return () => {
      live = false;
      watch?.disconnect();
      removeEventListener("resize", resize);
      made?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    view.current.changed = true;
  }, [sim, ready]);

  useEffect(() => {
    if (!inView) return;
    let frame;
    let last = performance.now();
    const v = view.current;
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const goal = aligned ? 1 : 0;
      if (v.f !== goal) {
        v.f = still ? goal : goal ? Math.min(1, v.f + dt / 1.2) : Math.max(0, v.f - dt / 1.2);
        v.changed = true;
        if (v.f === goal) setSettled(aligned);
      }
      if (!paused && !still) {
        v.t = (v.t + dt * SPEED) % END;
        v.dirty = true;
      }
      const s = scene.current;
      if (s && (v.changed || v.dirty)) {
        if (v.changed) {
          const eased = v.f * v.f * (3 - 2 * v.f);
          if (v.f === 1) s.setEstimate(sim.done, sim.errors, sim.max);
          else s.setEstimate(v.f === 0 ? sim.raw : partial(sim.fit, sim.raw, eased), null);
        }
        v.step = Math.min(GT.length - 1, Math.round(v.t / DT));
        s.render(v);
        if (clock.current) clock.current.textContent = `${Math.round(v.t)} s of ${Math.round(END)} s`;
        v.changed = v.dirty = false;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, aligned, paused, still, sim, ready]);

  const orbit = (dyaw, dpitch) => {
    const v = view.current;
    v.yaw += dyaw;
    v.pitch = Math.max(0.05, Math.min(1.45, v.pitch + dpitch));
    v.dirty = true;
  };
  const drag = useRef(null);
  const onKey = (e) => {
    const by = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!by) return;
    e.preventDefault();
    orbit(...by);
  };

  const toggle = () => {
    setAligned(!aligned);
    setSettled(false);
    setTab(aligned ? 0 : 1);
  };
  const active = [["stereo_inertial_euroc"], ["evo_ape"], ["median RMSE"]][tab];

  return (
    <div ref={ref} className="grid bg-night text-onNight lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="min-w-0">
        <div
          ref={host}
          tabIndex={0}
          role="img"
          aria-label="3D view of a drone's flight path. Drag or use the arrow keys to orbit."
          data-snap="drag to orbit"
          onKeyDown={onKey}
          onPointerDown={(e) => {
            drag.current = [e.clientX, e.clientY];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const [x, y] = drag.current;
            drag.current = [e.clientX, e.clientY];
            orbit((x - e.clientX) * 0.008, e.pointerType === "mouse" ? (e.clientY - y) * 0.006 : 0);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          className="h-[60vh] max-h-[38rem] min-h-[20rem] cursor-grab touch-pan-y active:cursor-grabbing"
        >
          {failed && <p className="p-6 text-[17px]">The 3D view needs WebGL. The alignment below still runs on the same path.</p>}
        </div>
        <div className="px-5 pb-8 sm:px-8">
          <p className="flex flex-wrap items-center justify-between gap-x-4 text-[15px]">
            <span>
              <span aria-hidden="true">━ </span>Ground truth, drone at <span ref={clock} className="font-mono" />
            </span>
            {!still && (
              <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="min-h-[44px] font-semibold underline underline-offset-4 active:scale-[0.97]">
                {paused ? "Fly" : "Pause flight"}
              </button>
            )}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-3">
            <button type="button" onClick={toggle} className="btn-primary active:scale-[0.97]">
              {aligned ? "Back to its own frame" : "Align"}
            </button>
            <label className="min-w-[14rem] flex-1">
              <span className="flex justify-between gap-3 text-[15px]">
                <span>Drift in the simulated estimate</span>
                <span className="whitespace-nowrap font-mono">{drift.toFixed(2)} m</span>
              </span>
              <input type="range" min="0" max="0.6" step="0.01" value={drift} onChange={(e) => setDrift(+e.target.value)} className="h-11 w-full accent-accent" />
            </label>
          </div>
          <div className="mt-4 min-h-[9rem]" aria-live="polite">
            {aligned && settled ? (
              <>
                <p className="font-slab text-2xl font-extrabold leading-tight sm:text-4xl">
                  This simulated path: ATE RMSE <span className="text-accent" data-testid="rmse">{sim.rmse.toFixed(3)} m</span>
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-3 text-[15px]">
                  <span>Error along the path: 0</span>
                  <span aria-hidden="true" className="h-2 w-32 bg-gradient-to-r from-design to-accent" />
                  <span>{(sim.max * 100).toFixed(0)} cm</span>
                </p>
              </>
            ) : (
              <p className="text-[17px]" data-testid="unaligned">
                The coloured path is a simulated estimate in its own coordinate frame. Compared as it stands, it is{" "}
                <strong className="text-accent">{sim.unaligned.toFixed(2)} m</strong> off, mostly because the two frames differ. Press Align.
              </p>
            )}
          </div>
          <p className="mt-2 max-w-prose text-[15px]">
            Flight path: EuRoC MH_02_easy ground truth (Burri et al., 2016, non-commercial use). The estimate here is simulated. The alignment
            is a real SE(3) Umeyama fit, without scale, computed in your browser. My 0.0330 m comes from my real runs, not from this view.
          </p>
        </div>
      </div>
      <CodePane files={[run, score, summarize]} tab={tab} onTab={setTab} active={active} className="border-onNight/25 lg:sticky lg:top-0 lg:self-start lg:border-l" />
    </div>
  );
};

export default SlamFlight;
