import { useEffect, useRef, useState } from "react";

export type Venue = { name: string; lat: number | null; lng: number | null; link: string };

type Suggestion = { label: string; name: string; lat: number; lng: number };

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: Record<string, string | undefined>;
};

function toSuggestion(f: PhotonFeature): Suggestion | null {
  const c = f.geometry?.coordinates;
  const p = f.properties ?? {};
  if (!c || typeof c[0] !== "number" || typeof c[1] !== "number" || !p["name"]) return null;
  const parts = [p["name"], p["city"] ?? p["district"] ?? p["county"], p["state"], p["country"]].filter(
    (v, i, arr): v is string => !!v && arr.indexOf(v) === i,
  );
  return { label: parts.join(", "), name: parts.slice(0, 3).join(", "), lat: c[1], lng: c[0] };
}

export function VenueField({ value, onChange }: { value: Venue; onChange: (v: Venue) => void }) {
  const [mode, setMode] = useState<"search" | "link">("search");
  const [query, setQuery] = useState(value.name);
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "empty" | "error">("idle");
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const picked = useRef(false);

  useEffect(() => {
    if (mode !== "search") return;
    if (picked.current) {
      picked.current = false;
      return;
    }
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      setOpen(false);
      setState("idle");
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setState("loading");
      setOpen(true);
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lat=10.35&lon=76.5&lang=en`;
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { features?: PhotonFeature[] };
        const list = (json.features ?? []).map(toSuggestion).filter((s): s is Suggestion => !!s);
        setResults(list);
        setActive(-1);
        setState(list.length ? "idle" : "empty");
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setResults([]);
        setState("error");
      }
    }, 400);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, mode]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (s: Suggestion) => {
    picked.current = true;
    setQuery(s.name);
    setOpen(false);
    onChange({ name: s.name, lat: s.lat, lng: s.lng, link: "" });
  };

  const switchMode = (next: "search" | "link") => {
    setMode(next);
    setOpen(false);
    setQuery("");
    onChange({ name: "", lat: null, lng: null, link: "" });
  };

  if (mode === "link") {
    return (
      <div className="field">
        <label htmlFor="bf-venue-link">VENUE LOCATION (GOOGLE MAPS)</label>
        <input
          id="bf-venue-link"
          value={value.link}
          inputMode="url"
          placeholder="Paste a Google Maps link"
          onChange={(e) => onChange({ name: "", lat: null, lng: null, link: e.target.value })}
        />
        <button type="button" className="venue-switch" onClick={() => switchMode("search")}>
          Or search for the venue instead
        </button>
      </div>
    );
  }

  return (
    <div className="field district-field" ref={wrapRef}>
      <label htmlFor="bf-venue">VENUE LOCATION (GOOGLE MAPS)</label>
      <div style={{ position: "relative" }}>
      <input
        id="bf-venue"
        value={query}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls="bf-venue-list"
        placeholder="Search for the venue"
        onChange={(e) => {
          setQuery(e.target.value);
          onChange({ name: e.target.value, lat: null, lng: null, link: "" });
        }}
        onFocus={() => results.length && setOpen(true)}
        onKeyDown={(e) => {
          if (!open || !results.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && active >= 0) {
            e.preventDefault();
            pick(results[active]!);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (
        <div className="district-panel" id="bf-venue-list" role="listbox">
          {state === "loading" && <div className="district-row venue-note">Searching...</div>}
          {state === "empty" && <div className="district-row venue-note">No places found. Try another name.</div>}
          {state === "error" && (
            <div className="district-row venue-note">Search isn&rsquo;t available right now. You can paste a link instead.</div>
          )}
          {state === "idle" &&
            results.map((s, i) => (
              <button
                type="button"
                key={`${s.lat},${s.lng},${i}`}
                role="option"
                aria-selected={i === active}
                className={"district-row venue-row" + (i === active ? " district-row-on" : "")}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(s)}
              >
                <span>{s.label}</span>
              </button>
            ))}
        </div>
      )}
      </div>
      <button type="button" className="venue-switch" onClick={() => switchMode("link")}>
        Or paste a Google Maps link instead
      </button>
    </div>
  );
}
