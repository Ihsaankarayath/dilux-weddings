import { useEffect, useRef } from "react";

export function usePackageGestures(onRotate: (direction: "left" | "right") => void) {
  const stageRef = useRef<HTMLDivElement>(null);
  const callback = useRef(onRotate);
  callback.current = onRotate;
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let start: { x: number; y: number; id: number } | undefined;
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
      stage.setPointerCapture(event.pointerId);
    };
    const up = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const x = event.clientX - start.x;
      const y = event.clientY - start.y;
      const threshold = Math.max(24, Math.min(60, stage.clientWidth * .08));
      if (Math.abs(x) >= threshold && Math.abs(x) > Math.abs(y) * 1.3) rotate(x > 0 ? "right" : "left");
      start = undefined;
    };
    const cancel = () => { start = undefined; };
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
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", cancel);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => { clearTimeout(wheelTimer); stage.removeEventListener("pointerdown", down); stage.removeEventListener("pointerup", up); stage.removeEventListener("pointercancel", cancel); stage.removeEventListener("wheel", wheel); };
  }, []);
  return stageRef;
}