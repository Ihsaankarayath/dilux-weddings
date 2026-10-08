import { useEffect, useRef, useState } from "react";
import { wrapMarqueePosition } from "@/lib/testimonial-motion";

export function useTestimonialMarquee(speed: number, contentKey: string) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cycleRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const cycle = cycleRef.current;
    if (!viewport || !track || !cycle) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverDevice = window.matchMedia("(hover: hover)");
    let cycleHeight = 0;
    let position = 0;
    let frame = 0;
    let previousTime = 0;
    let visible = false;
    let hovered = false;
    let touching = false;
    let focused = false;
    let disposed = false;

    const paint = () => { track.style.transform = `translate3d(0, ${-position}px, 0)`; };
    const measure = () => {
      cycleHeight = cycle.getBoundingClientRect().height;
      if (cycleHeight <= 0) return;
      position = wrapMarqueePosition(position, 0, cycleHeight);
      setCopies(Math.max(2, Math.ceil(viewport.clientHeight / cycleHeight) + 1));
      paint();
    };
    const tick = (time: number) => {
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 0;
      previousTime = time;
      if (visible && !document.hidden && !reducedMotion.matches && !hovered && !touching && !focused) {
        position = wrapMarqueePosition(position, speed * elapsed / 1000, cycleHeight);
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    const enter = () => { hovered = hoverDevice.matches; };
    const leave = () => { hovered = false; };
    const touchStart = () => { touching = true; };
    const touchEnd = (event: TouchEvent) => { touching = event.touches.length > 0; };
    const focusIn = () => { focused = true; };
    const focusOut = (event: FocusEvent) => { focused = event.relatedTarget instanceof Node && viewport.contains(event.relatedTarget); };
    const resetMotion = () => { position = 0; previousTime = 0; viewport.scrollTop = 0; paint(); };
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(cycle);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; previousTime = 0; });
    intersection.observe(viewport);
    viewport.addEventListener("mouseenter", enter);
    viewport.addEventListener("mouseleave", leave);
    viewport.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: true });
    window.addEventListener("touchcancel", touchEnd, { passive: true });
    viewport.addEventListener("focusin", focusIn);
    viewport.addEventListener("focusout", focusOut);
    reducedMotion.addEventListener("change", resetMotion);
    measure();
    void document.fonts.ready.then(() => { if (!disposed) measure(); });
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      viewport.removeEventListener("mouseenter", enter);
      viewport.removeEventListener("mouseleave", leave);
      viewport.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
      viewport.removeEventListener("focusin", focusIn);
      viewport.removeEventListener("focusout", focusOut);
      reducedMotion.removeEventListener("change", resetMotion);
    };
  }, [speed, contentKey]);

  return { viewportRef, trackRef, cycleRef, copies };
}