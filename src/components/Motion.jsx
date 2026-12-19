import { useEffect, useRef, useState } from "react";
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
// A number that counts up to its value (and from the old value to a new one). Shows the final value at once if the person prefers less motion.
export function Num({ v, f = (x) => String(x), ms = 750 }) {
  const [x, setX] = useState(() => (calm() ? v : 0)); const prev = useRef(calm() ? v : 0);
  useEffect(() => {
    const from = prev.current; prev.current = v; if (calm() || from === v) { setX(v); return; }
    let raf, t0; const step = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); setX(from + (v - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{f(x)}</>;
}
// Round progress ring that fills smoothly when it appears.
export function Ring({ pct, tone, label }) {
  const [on, setOn] = useState(false); useEffect(() => { const r = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(r); }, []);
  return <div className={"ring " + (tone || "")} style={{ "--p": on ? Math.min(pct, 100) : 0 }} role="img" aria-label={label || `${pct}%`}><span>{pct}%</span></div>;
}
// Soft light that follows the pointer over cards (set once, in the layout).
export function usePointerGlow() {
  useEffect(() => {
    let raf = 0, last = null;
    const f = (e) => { last = e; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const t = last.target.closest?.(".tile,.panel,.card2"); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty("--mx", last.clientX - r.left + "px"); t.style.setProperty("--my", last.clientY - r.top + "px"); }); };
    document.addEventListener("pointermove", f, { passive: true }); return () => { document.removeEventListener("pointermove", f); cancelAnimationFrame(raf); };
  }, []);
}
