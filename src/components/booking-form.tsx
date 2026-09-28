import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { submitEnquiry } from "@/lib/enquiry.functions";
import laurel from "@/assets/dilux/laurel.webp";
import { VenueField, type Venue } from "@/components/venue-field";
import { MAX_DAYS, MultiDatePicker, type WeddingDay } from "@/components/multi-date-picker";

const LOCATIONS = ["Kerala", "Bangalore", "Dubai", "Other"] as const;
const SERVICES = ["Photography", "Wedding Film", "Both", "Pre-wedding", "Other"] as const;
const KERALA_DISTRICTS = [
  "Alappuzha",
  "Ernakulam",
  "Idukki",
  "Kannur",
  "Kasaragod",
  "Kollam",
  "Kottayam",
  "Kozhikode",
  "Malappuram",
  "Palakkad",
  "Pathanamthitta",
  "Thiruvananthapuram",
  "Thrissur",
  "Wayanad",
] as const;

type Errors = {
  name?: string;
  phone?: string;
  email?: string;
  weddingDate?: string;
  location?: string;
  otherLocation?: string;
};

export function BookingForm() {
  const send = useServerFn(submitEnquiry);
  const lastSubmit = useRef(0);
  const [values, setValues] = useState({
    name: "",
    partnerName: "",
    phone: "",
    email: "",
    location: "",
    district: "",
    otherLocation: "",
    message: "",
    honeypot: "",
  });
  const [weddingDays, setWeddingDays] = useState<WeddingDay[]>([]);
  const [venue, setVenue] = useState<Venue>({ name: "", lat: null, lng: null, link: "" });
  const [services, setServices] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [districtOpen, setDistrictOpen] = useState(false);
  const districtRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!districtOpen) return;
    const onDown = (e: MouseEvent) => {
      if (districtRef.current && !districtRef.current.contains(e.target as Node)) {
        setDistrictOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDistrictOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [districtOpen]);

  const set = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setValues((prev) => ({ ...prev, [key]: event.target.value }));

  const setLocation = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const location = event.target.value;
    setValues((prev) => ({
      ...prev,
      location,
      // Clear the district whenever Kerala is no longer selected.
      district: location === "Kerala" ? prev.district : "",
    }));
  };

  function validate() {
    const next: Errors = {};
    if (!values.name.trim()) next.name = "Please tell us your name.";
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Please add a number with at least 10 digits.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
      next.email = "That email doesn't look quite right.";
    if (weddingDays.length === 0) next.weddingDate = "Please select at least one date.";
    else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (weddingDays.some((day) => new Date(`${day.date}T00:00:00`) < today))
        next.weddingDate = "Please choose dates that haven't passed.";
      else if (weddingDays.length > MAX_DAYS)
        next.weddingDate = `Please choose up to ${MAX_DAYS} days.`;
    }
    if (!values.location) next.location = "Please choose a location.";
    if (values.location === "Other" && !values.otherLocation.trim())
      next.otherLocation = "Please type the place.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (values.honeypot) return;
    if (Date.now() - lastSubmit.current < 30000) {
      setStatus("error");
      return;
    }
    if (!validate()) return;
    setStatus("sending");
    try {
      await send({
        data: {
          name: values.name,
          partnerName: values.partnerName,
          phone: values.phone,
          email: values.email,
          weddingDays: weddingDays.map((day) => ({
            date: day.date,
            event: (day.event ?? "").trim(),
          })),
          location: values.location as (typeof LOCATIONS)[number],
          otherLocation: values.otherLocation,
          services,
          venueName: venue.name,
          venueLat: venue.lat,
          venueLng: venue.lng,
          venueLink: venue.link,
          message: values.message,
          honeypot: "",
        },
      });
      lastSubmit.current = Date.now();
      setStatus("done");
    } catch (error) {
      console.error(error);
      lastSubmit.current = Date.now();
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="booking-thanks">
        <img src={laurel} alt="" loading="lazy" />
        <p>Thank you. We&rsquo;ve received your enquiry and will get back to you soon.</p>
      </div>
    );
  }

  return (
    <form className="booking-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="bf-name">YOUR NAME</label>
        <input id="bf-name" value={values.name} onChange={set("name")} autoComplete="name" />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </div>

      <div className="field">
        <label htmlFor="bf-partner">PARTNER&rsquo;S NAME</label>
        <input id="bf-partner" value={values.partnerName} onChange={set("partnerName")} />
      </div>

      <div className="field">
        <label htmlFor="bf-phone">PHONE / WHATSAPP</label>
        <input id="bf-phone" value={values.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </div>

      <div className="field">
        <label htmlFor="bf-email">EMAIL</label>
        <input id="bf-email" value={values.email} onChange={set("email")} inputMode="email" autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="field">
        <span className="field-label">WEDDING DATES</span>
        <MultiDatePicker value={weddingDays} onChange={setWeddingDays} />
        {errors.weddingDate && <span className="field-error">{errors.weddingDate}</span>}
      </div>

      <div className="field">
        <label htmlFor="bf-location">WEDDING LOCATION</label>
        <select id="bf-location" value={values.location} onChange={setLocation}>
          <option value="">Select</option>
          {LOCATIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.location && <span className="field-error">{errors.location}</span>}
      </div>

      {values.location === "Kerala" && (
        <div className="field district-field" ref={districtRef}>
          <span className="field-label" id="bf-district-label">KERALA DISTRICT</span>
          <button
            type="button"
            className={"district-trigger" + (districtOpen ? " district-trigger-open" : "")}
            aria-haspopup="listbox"
            aria-expanded={districtOpen}
            aria-labelledby="bf-district-label"
            onClick={() => setDistrictOpen((o) => !o)}
          >
            <span className="district-trigger-text">{values.district || "Select"}</span>
            <span className="district-caret" aria-hidden="true">▾</span>
          </button>
          {districtOpen && (
            <div className="district-panel" role="listbox" aria-labelledby="bf-district-label">
              <button
                type="button"
                className={"district-row" + (values.district === "" ? " district-row-on" : "")}
                role="option"
                aria-selected={values.district === ""}
                onClick={() => {
                  setValues((p) => ({ ...p, district: "" }));
                  setDistrictOpen(false);
                }}
              >
                <span>Select</span>
                {values.district === "" && <span className="district-check" aria-hidden="true">✓</span>}
              </button>
              {KERALA_DISTRICTS.map((d) => {
                const on = values.district === d;
                return (
                  <button
                    type="button"
                    key={d}
                    className={"district-row" + (on ? " district-row-on" : "")}
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      setValues((p) => ({ ...p, district: d }));
                      setDistrictOpen(false);
                    }}
                  >
                    <span>{d}</span>
                    {on && <span className="district-check" aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {values.location === "Other" && (
        <div className="field">
          <label htmlFor="bf-other">WHICH PLACE</label>
          <input id="bf-other" value={values.otherLocation} onChange={set("otherLocation")} />
          {errors.otherLocation && <span className="field-error">{errors.otherLocation}</span>}
        </div>
      )}

      <VenueField value={venue} onChange={setVenue} />

      <div className="field">
        <span className="field-label">WHAT DO YOU NEED?</span>
        <div className="chip-row">
          {SERVICES.map((service) => {
            const active = services.includes(service);
            return (
              <button
                type="button"
                key={service}
                className={active ? "chip chip-on" : "chip"}
                aria-pressed={active}
                onClick={() =>
                  setServices((prev) =>
                    prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
                  )
                }
              >
                {service}
              </button>
            );
          })}
        </div>
      </div>

      <div className="field">
        <label htmlFor="bf-message">TELL US ABOUT YOUR DAY</label>
        <textarea id="bf-message" rows={4} value={values.message} onChange={set("message")} />
      </div>

      <div className="honeypot" aria-hidden="true">
        <label htmlFor="bf-company">Company</label>
        <input id="bf-company" tabIndex={-1} autoComplete="off" value={values.honeypot} onChange={set("honeypot")} />
      </div>

      <button type="submit" className="booking-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send Enquiry"}
      </button>

      {status === "error" && (
        <p className="field-error booking-fail">
          Something went wrong. Please try again or{" "}
          <a href="https://wa.me/917012707814" target="_blank" rel="noreferrer">
            message us on WhatsApp
          </a>
          .
        </p>
      )}

      <p className="booking-consent">
        By sending this, you agree to our <Link to="/privacy">Privacy Policy</Link> and{" "}
        <Link to="/terms">Terms</Link>.
      </p>
    </form>
  );
}
