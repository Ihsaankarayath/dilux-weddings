import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePackageGestures } from "@/hooks/use-package-gestures";
import {
  PACKAGES,
  adjustSelection,
  clampSelections,
  includesGazette,
  quoteText,
  rotatePackage,
  type NumericField,
  type PackageId,
  type Selections,
} from "@/lib/packages";
import { buildQuotePdf } from "@/lib/package-quote-pdf";
import { submitPackageQuote } from "@/lib/package-quote.functions";

const fields: { key: NumericField; label: string }[] = [
  { key: "photographers", label: "Photographers" },
  { key: "hours", label: "Coverage hours" },
  { key: "photos", label: "Edited photos" },
];

const SESSION_KEY = "dilux-package-session";

type PackageSession = {
  choices: Partial<Record<PackageId, Selections>>;
  giftSeen: Partial<Record<PackageId, boolean>>;
  requested: Partial<Record<PackageId, boolean>>;
  active: PackageId | null;
};

const emptySession = (): PackageSession => ({ choices: {}, giftSeen: {}, requested: {}, active: null });

function readSession(): PackageSession {
  if (typeof window === "undefined") return emptySession();
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return emptySession();
    return { ...emptySession(), ...(JSON.parse(raw) as Partial<PackageSession>) };
  } catch {
    return emptySession();
  }
}

function writeSession(session: PackageSession) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage may be unavailable; the flow still works in memory */
  }
}

export function OurPackages() {
  const [center, setCenter] = useState(0);
  const [builder, setBuilder] = useState<PackageId | null>(null);
  const [choices, setChoices] = useState<Partial<Record<PackageId, Selections>>>({});
  const [giftSeen, setGiftSeen] = useState<Partial<Record<PackageId, boolean>>>({});
  const [requested, setRequested] = useState<Partial<Record<PackageId, boolean>>>({});
  const [saved, setSaved] = useState(false);
  const [screen, setScreen] = useState<"builder" | "gift" | "request">("builder");
  const [contactError, setContactError] = useState(false);
  const rotate = (direction: "left" | "right") => setCenter(value => rotatePackage(value, direction));
  const stageRef = usePackageGestures(rotate);
  const tier = PACKAGES.find(item => item.id === builder);
  const selections = tier ? clampSelections(choices[tier.id] ?? tier.defaults, tier.limits) : undefined;

  // Restore an in-flight session after a mobile tab reload (e.g. returning from WhatsApp).
  useEffect(() => {
    const state = readSession();
    if (!state.active) return;
    const restoredTier = PACKAGES.find(item => item.id === state.active);
    if (!restoredTier) return;
    setChoices(state.choices);
    setGiftSeen(state.giftSeen);
    setRequested(state.requested);
    setBuilder(state.active);
    setScreen(state.requested[state.active] ? "request" : "builder");
    setSaved(Boolean(state.choices[state.active]));
  }, []);

  const persist = () => writeSession({ choices, giftSeen, requested, active: builder });
  const persistPatch = (patch: Partial<PackageSession>) => writeSession({ ...readSession(), ...patch });

  const open = (id: PackageId) => {
    setBuilder(id);
    setSaved(false);
    setGiftSeen(previous => ({ ...previous, [id]: false }));
    setScreen(requested[id] ? "request" : "builder");
    setContactError(false);
    persistPatch({ active: id });
  };
  const back = () => {
    setBuilder(null);
    setScreen("builder");
    persistPatch({ active: null });
  };
  const update = (next: Selections) => {
    if (!tier) return;
    const nextChoices = { ...choices, [tier.id]: next };
    setChoices(nextChoices);
    setSaved(false);
    writeSession({ ...readSession(), choices: nextChoices, giftSeen, requested, active: builder });
  };
  const save = () => {
    if (!tier || !selections) return;
    const nextChoices = { ...choices, [tier.id]: { ...selections } };
    const nextGiftSeen = { ...giftSeen, [tier.id]: true };
    setChoices(nextChoices);
    setGiftSeen(nextGiftSeen);
    setSaved(true);
    writeSession({ ...readSession(), choices: nextChoices, giftSeen: nextGiftSeen, requested, active: tier.id });
    if (includesGazette(tier.id) && !giftSeen[tier.id]) setScreen("gift");
  };
  const request = () => {
    if (!tier || !selections || !saved) return;
    const gift = includesGazette(tier.id);
    // Show and persist the confirmation before handing off to WhatsApp, so it
    // survives the app switch and any reload the mobile browser performs.
    const nextRequested = { ...requested, [tier.id]: true };
    setRequested(nextRequested);
    setScreen("request");
    writeSession({
      choices: { ...choices, [tier.id]: { ...selections } },
      giftSeen,
      requested: nextRequested,
      active: tier.id,
    });
    void buildQuotePdf({
      packageName: tier.name,
      photographers: selections.photographers,
      hours: selections.hours,
      photos: selections.photos,
      film: selections.film,
      gift,
    })
      .then(pdf =>
        submitPackageQuote({
          data: {
            packageName: tier.name,
            photographers: selections.photographers,
            hours: selections.hours,
            photos: selections.photos,
            film: selections.film,
            gift,
            pdf,
          },
        }),
      )
      .catch(error => console.error("Quote PDF or email failed", error));
    const contact = window.open(`https://wa.me/917012707814?text=${encodeURIComponent(quoteText(tier.name, selections, gift))}`, "_blank");
    if (!contact) {
      setContactError(true);
      return;
    }
    contact.opener = null;
  };
  return (
    <section id="packages" className="our-packages" aria-labelledby="packages-title">
      <header className="packages-heading">
        <h2 id="packages-title">
          Our <em>Packages</em>
        </h2>
        <div className="gold-line" />
      </header>
      <div
        ref={stageRef}
        className="package-stage"
        hidden={builder !== null}
        role="region"
        aria-roledescription="carousel"
        aria-label="Wedding packages"
        tabIndex={0}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            rotate(event.key === "ArrowLeft" ? "left" : "right");
          }
        }}
      >
        {PACKAGES.map((item, index) => {
          const slot = (index - center + 3) % 3;
          const position = slot === 0 ? "center" : slot === 1 ? "right" : "left";
          return (
            <article key={item.id} className={`package-card package-card-${position}`} aria-label={`${item.name} package${slot === 0 ? ", selected" : ""}`}>
              <span className="package-eyebrow">{item.name.toUpperCase()}</span>
              <h3>{item.name}</h3>
              <ul>
                <li>— {item.defaults.photographers} {item.defaults.photographers === 1 ? "photographer" : "photographers"}</li>
                <li>— {item.defaults.hours} hours of coverage</li>
                <li>— {item.defaults.photos} edited photographs</li>
                <li>— {item.defaults.film ? "Cinematic highlight film" : "Photography collection"}</li>
              </ul>
              <Button variant="outline" className="package-action package-card-action" disabled={slot !== 0} tabIndex={slot === 0 ? 0 : -1} onClick={() => open(item.id)}>
                CUSTOMIZE
              </Button>
            </article>
          );
        })}
      </div>
      {!builder && (
        <div className="package-navigation">
          <Button variant="ghost" size="icon" aria-label="Previous package" onClick={() => rotate("right")}>
            <ArrowLeft />
          </Button>
          <span aria-live="polite">{PACKAGES[center]?.name}</span>
          <Button variant="ghost" size="icon" aria-label="Next package" onClick={() => rotate("left")}>
            <ArrowRight />
          </Button>
        </div>
      )}
      {tier && selections && (
        <div className="package-builder-wrap">
          <Button variant="link" className="package-back" onClick={back}>
            <ArrowLeft /> Back to Packages
          </Button>
          <div className="package-builder" aria-live="polite">
            {screen === "gift" ? (
              <div className="package-result">
                <Button variant="outline" size="icon" className="package-close" aria-label="Close gift reveal" onClick={() => setScreen("builder")}>
                  <X />
                </Button>
                <span className="package-result-eyebrow">A LITTLE SOMETHING EXTRA</span>
                <span className="package-ornament" aria-hidden>
                  ✦
                </span>
                <h3>The Wedding Gazette, On Us</h3>
                <p>With this package, you receive a complimentary keepsake newspaper of your wedding day — your story, beautifully printed and yours to keep.</p>
              </div>
            ) : screen === "request" ? (
              <div className="package-result">
                <span className="package-ornament" aria-hidden>
                  ✦
                </span>
                <h3>Your Request Has Been Sent</h3>
                <p>We’ve received your customized plan and will be in touch shortly to confirm the details.</p>
                {contactError && (
                  <p className="package-contact-error">
                    WhatsApp didn’t open — <a href="https://wa.me/917012707814" target="_blank" rel="noreferrer">message us on WhatsApp</a>.
                  </p>
                )}
                <Button asChild variant="outline" className="package-action">
                  <a href="#booking" onClick={back}>
                    RESERVE YOUR DATE
                  </a>
                </Button>
              </div>
            ) : (
              <>
                <span className="package-eyebrow">{tier.name.toUpperCase()}</span>
                <h3>{tier.name}</h3>
                {fields.map(field => {
                  const [min, max] = tier.limits[field.key];
                  return (
                    <div className="package-builder-row" key={field.key}>
                      <label id={`package-${field.key}`}>{field.label}</label>
                      <div className="package-stepper">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Decrease ${field.label.toLowerCase()}`}
                          disabled={selections[field.key] <= min}
                          onClick={() => update({ ...selections, [field.key]: adjustSelection(selections[field.key], -1, tier.limits[field.key]) })}
                        >
                          <Minus />
                        </Button>
                        <output aria-labelledby={`package-${field.key}`}>{selections[field.key]}</output>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Increase ${field.label.toLowerCase()}`}
                          disabled={selections[field.key] >= max}
                          onClick={() => update({ ...selections, [field.key]: adjustSelection(selections[field.key], 1, tier.limits[field.key]) })}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                <div className="package-builder-row">
                  <span id="film-toggle-label">Cinematic highlight film</span>
                  <Button variant="ghost" className="package-toggle" role="switch" aria-checked={selections.film} aria-labelledby="film-toggle-label" onClick={() => update({ ...selections, film: !selections.film })}>
                    <span />
                  </Button>
                </div>
                {giftSeen[tier.id] && includesGazette(tier.id) && (
                  <div className="package-builder-row package-gift-row">
                    <div>
                      <span>The Wedding Gazette</span>
                      <small>Keepsake Print Edition</small>
                    </div>
                    <div className="package-gift-control">
                      <small>FREE</small>
                      <Button variant="ghost" className="package-toggle" role="switch" aria-label="The Wedding Gazette, included free" aria-checked={true} disabled>
                        <span />
                      </Button>
                    </div>
                  </div>
                )}
                <div className="package-builder-actions">
                  <Button variant="outline" className="package-action" onClick={save}>
                    {saved ? (
                      <>
                        SAVED <Check />
                      </>
                    ) : (
                      "SAVE MY SELECTIONS"
                    )}
                  </Button>
                  <Button variant="outline" className="package-action" disabled={!saved} onClick={request}>
                    REQUEST THIS QUOTE
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
