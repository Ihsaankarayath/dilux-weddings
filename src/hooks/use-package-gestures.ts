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
    let wheelLocked = false;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button,a"))) return;
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
      latest = { x: event.clientX, y: event.clientY };
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        /* pointer may already be inactive */
      }
    };
    const move = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      latest = { x: event.clientX, y: event.clientY };
    };
    const settle = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const x = (latest?.x ?? event.clientX) - start.x;
      const y = (latest?.y ?? event.clientY) - start.y;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) callback.current(x > 0 ? "right" : "left");
      start = undefined;
      latest = undefined;
    };
    const cancel = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      // A vertical page scroll can steal the pointer mid-swipe; still honor an unmistakable horizontal drag.
      const x = (latest?.x ?? event.clientX) - start.x;
      const y = (latest?.y ?? event.clientY) - start.y;
      if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) callback.current(x > 0 ? "right" : "left");
      start = undefined;
      latest = undefined;
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) < Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (wheelLocked) return;
      if (event.deltaX > 15) {
        callback.current("left");
        wheelLocked = true;
      } else if (event.deltaX < -15) {
        callback.current("right");
        wheelLocked = true;
      }
      if (wheelLocked) wheelTimer = setTimeout(() => { wheelLocked = false; }, 550);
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
