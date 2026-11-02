import { useEffect, useRef } from "react";

export function usePackageGestures(onRotate: (direction: "left" | "right") => void) {
  const stageRef = useRef<HTMLDivElement>(null);
  const callback = useRef(onRotate);
  callback.current = onRotate;
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let start: { x: number; y: number; id: number } | undefined;
    let latest: { x: number; y: number } | undefined;
    let lockedUntil = 0;
    let wheelTotal = 0;
    let wheelConsumed = false;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    const rotate = (direction: "left" | "right") => {
      if (performance.now() < lockedUntil) return;
      lockedUntil = performance.now() + 520;
      callback.current(direction);
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button,a"))) return;
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
      latest = { x: event.clientX, y: event.clientY };
      try { stage.setPointerCapture(event.pointerId); } catch { /* pointer may already be inactive */ }
    };
    const move = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      latest = { x: event.clientX, y: event.clientY };
    };
    const settle = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const x = (latest?.x ?? event.clientX) - start.x;
      const y = (latest?.y ?? event.clientY) - start.y;
      const threshold = Math.max(24, Math.min(60, stage.clientWidth * .08));
      if (Math.abs(x) >= threshold && Math.abs(x) > Math.abs(y) * 1.3) rotate(x > 0 ? "right" : "left");
      start = undefined;
      latest = undefined;
    };
    const cancel = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      // A vertical page scroll can steal the pointer mid-swipe; still honor an unmistakable horizontal drag.
      const x = (latest?.x ?? event.clientX) - start.x;
      const y = (latest?.y ?? event.clientY) - start.y;
      const threshold = Math.max(24, Math.min(60, stage.clientWidth * .08));
      if (Math.abs(x) >= threshold * 1.4 && Math.abs(x) > Math.abs(y) * 1.6) rotate(x > 0 ? "right" : "left");
      start = undefined;
      latest = undefined;
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.3) return;
      event.preventDefault();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { wheelTotal = 0; wheelConsumed = false; }, 220);
      if (wheelConsumed) return;
      wheelTotal += event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1);
      if (Math.abs(wheelTotal) >= 32) { rotate(wheelTotal > 0 ? "left" : "right"); wheelConsumed = true; }
    };
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", settle);
    stage.addEventListener("pointercancel", cancel);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(wheelTimer);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", settle);
      stage.removeEventListener("pointercancel", cancel);
      stage.removeEventListener("wheel", wheel);
    };
  }, []);
  return stageRef;
}
