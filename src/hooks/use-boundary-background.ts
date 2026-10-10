import { useEffect } from "react";

export function useBoundaryBackground() {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const definitions = [
      ["statement", "weddings", "--cream", "--taupe"],
      ["weddings", "films", "--taupe", "--brown"],
      ["films", "quote-section", "--brown", "--cream"],
    ];
    const zones = definitions.flatMap(([from, to, fromColor, toColor], index) => {
      const outgoing = main.querySelector<HTMLElement>(`.${from}`);
      const incoming = main.querySelector<HTMLElement>(`.${to}`);
      return outgoing && incoming ? [{ outgoing, incoming, fromColor, toColor, id: String(index + 1) }] : [];
    });
    let frame = 0;
    let bounds: { top: number; boundary: number; bottom: number }[] = [];
    const documentTop = (element: HTMLElement) => {
      let top = 0;
      let current: HTMLElement | null = element;
      while (current) {
        top += current.offsetTop;
        current = current.offsetParent instanceof HTMLElement ? current.offsetParent : null;
      }
      return top;
    };
    const clear = () => {
      main.removeAttribute("data-background-zone");
      main.style.removeProperty("--boundary-background");
      main.style.removeProperty("--signature-ink");
      document.body.style.removeProperty("--boundary-background");
    };
    const update = () => {
      frame = 0;
      const top = window.scrollY;
      const bottom = top + window.innerHeight;
      const index = bounds.findIndex(bound => bound.boundary > top && bound.boundary < bottom);
      const zone = zones[index];
      const bound = bounds[index];
      if (!zone || !bound) { clear(); return; }
      const outgoingCoverage = Math.max(0, bound.boundary - Math.max(top, bound.top));
      const incomingCoverage = Math.max(0, Math.min(bottom, bound.bottom) - bound.boundary);
      const total = outgoingCoverage + incomingCoverage;
      const share = total > 0 ? incomingCoverage / total : 0;
      // Favor the majority continuously, rather than snapping at the halfway point.
      const progress = share * share * (3 - 2 * share);
      const color = `color-mix(in oklab, var(${zone.fromColor}) ${(1 - progress) * 100}%, var(${zone.toColor}))`;
      main.dataset["backgroundZone"] = zone.id;
      main.style.setProperty("--boundary-background", color);
      if (zone.id === "3") {
        // Move to dark ink before the background lightens to its midpoint;
        // the signature's fine contrasting edges bridge the polarity change.
        const inkShare = Math.min(1, Math.max(0, (progress - 0.12) / 0.36));
        const inkProgress = inkShare * inkShare * (3 - 2 * inkShare);
        main.style.setProperty("--signature-ink", `color-mix(in oklab, var(--cream-soft) ${(1 - inkProgress) * 100}%, var(--brown))`);
      } else {
        main.style.removeProperty("--signature-ink");
      }
      document.body.style.setProperty("--boundary-background", color);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => {
      bounds = zones.map(zone => ({
        top: documentTop(zone.outgoing),
        boundary: documentTop(zone.incoming),
        bottom: documentTop(zone.incoming) + zone.incoming.offsetHeight,
      }));
      schedule();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
      clear();
    };
  }, []);
}
