import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePackageGestures } from "@/hooks/use-package-gestures";
import { PACKAGES, adjustSelection, includesGazette, quoteText, rotatePackage, type NumericField, type PackageId, type Selections } from "@/lib/packages";
import laurel from "@/assets/dilux/laurel.webp";

const fields: { key: NumericField; label: string }[] = [{ key: "photographers", label: "Photographers" }, { key: "hours", label: "Coverage hours" }, { key: "photos", label: "Edited photos" }];

export function OurPackages() {
  const [center, setCenter] = useState(0);
  const [builder, setBuilder] = useState<PackageId | null>(null);
  const [choices, setChoices] = useState<Partial<Record<PackageId, Selections>>>({});
  const [saved, setSaved] = useState(false);
  const [giftSeen, setGiftSeen] = useState(false);
  const [screen, setScreen] = useState<"builder" | "gift" | "request">("builder");
  const [contactError, setContactError] = useState(false);
  const rotate = (direction: "left" | "right") => setCenter(value => rotatePackage(value, direction));
  const stageRef = usePackageGestures(rotate);
  const tier = PACKAGES.find(item => item.id === builder);
  const selections = tier ? choices[tier.id] ?? tier.defaults : undefined;
  const open = (id: PackageId) => { setBuilder(id); setSaved(false); setGiftSeen(false); setScreen("builder"); setContactError(false); };
  const back = () => { setBuilder(null); setScreen("builder"); };
  const save = () => {
    if (!tier || !selections) return;
    setChoices(previous => ({ ...previous, [tier.id]: { ...selections } }));
    setSaved(true);
    if (includesGazette(tier.id) && !giftSeen) { setGiftSeen(true); setScreen("gift"); }
  };
  const request = () => {
    if (!tier || !selections || !saved) return;
    const text = quoteText(tier.name, selections, includesGazette(tier.id));
    const contact = window.open(`https://wa.me/917012707814?text=${encodeURIComponent(text)}`, "_blank");
    if (!contact) { setContactError(true); return; }
    contact.opener = null;
    setScreen("request");
  };
  return <section id="packages" className="our-packages" aria-labelledby="packages-title">
    <header className="packages-heading"><h2 id="packages-title">Our <em>Packages</em></h2><div className="gold-line" /></header>
    <div ref={stageRef} className="package-stage" hidden={builder !== null} role="region" aria-roledescription="carousel" aria-label="Wedding packages" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); rotate(event.key === "ArrowLeft" ? "left" : "right"); } }}>
      {PACKAGES.map((item, index) => {
        const slot = (index - center + 3) % 3;
        const position = slot === 0 ? "center" : slot === 1 ? "right" : "left";
        return <article key={item.id} className={`package-card package-card-${position}`} aria-label={`${item.name} package${slot === 0 ? ", selected" : ""}`}>
          <span className="package-eyebrow">DILUX WEDDINGS</span><h3>{item.name}</h3><span className="package-rule" />
          <ul><li>{item.defaults.photographers} {item.defaults.photographers === 1 ? "photographer" : "photographers"}</li><li>{item.defaults.hours} hours of coverage</li><li>{item.defaults.photos} edited photographs</li><li>{item.defaults.film ? "Cinematic highlight film" : "Photography collection"}</li></ul>
          <Button variant="outline" className="package-action" disabled={slot !== 0} tabIndex={slot === 0 ? 0 : -1} onClick={() => open(item.id)}>CUSTOMIZE</Button>
        </article>;
      })}
    </div>
    {!builder && <div className="package-navigation"><Button variant="ghost" size="icon" aria-label="Previous package" onClick={() => rotate("right")}><ArrowLeft /></Button><span aria-live="polite">{PACKAGES[center]?.name}</span><Button variant="ghost" size="icon" aria-label="Next package" onClick={() => rotate("left")}><ArrowRight /></Button></div>}
    {tier && selections && <div className="package-builder-wrap">
      <Button variant="link" className="package-back" onClick={back}><ArrowLeft /> Back to Packages</Button>
      <div className="package-builder" aria-live="polite">
        {screen === "gift" ? <div className="package-result"><Button variant="outline" size="icon" className="package-close" aria-label="Close gift reveal" onClick={() => setScreen("builder")}><X /></Button><img src={laurel} alt="" /><h3>The Wedding Gazette, On Us</h3><p>A complimentary keepsake wedding newspaper, made for the moments you’ll treasure.</p></div> : screen === "request" ? <div className="package-result"><img src={laurel} alt="" /><h3>Your Quote Request Is Ready</h3><p>Your selections are ready in WhatsApp. Tap send there to share them with our team.</p><Button asChild variant="outline" className="package-action"><a href="#booking" onClick={back}>RESERVE YOUR DATE</a></Button></div> : <>
          <span className="package-eyebrow">YOUR COLLECTION</span><h3>{tier.name}</h3>
          {fields.map(field => { const [min, max] = tier.limits[field.key]; return <div className="package-builder-row" key={field.key}><label id={`package-${field.key}`}>{field.label}</label><div className="package-stepper"><Button variant="ghost" size="icon" aria-label={`Decrease ${field.label.toLowerCase()}`} disabled={selections[field.key] <= min} onClick={() => { setChoices(previous => ({ ...previous, [tier.id]: { ...selections, [field.key]: adjustSelection(selections[field.key], -1, tier.limits[field.key]) } })); setSaved(false); }}><Minus /></Button><output aria-labelledby={`package-${field.key}`}>{selections[field.key]}</output><Button variant="ghost" size="icon" aria-label={`Increase ${field.label.toLowerCase()}`} disabled={selections[field.key] >= max} onClick={() => { setChoices(previous => ({ ...previous, [tier.id]: { ...selections, [field.key]: adjustSelection(selections[field.key], 1, tier.limits[field.key]) } })); setSaved(false); }}><Plus /></Button></div></div>; })}
          <div className="package-builder-row"><span id="film-toggle-label">Cinematic highlight film</span><Button variant="ghost" className="package-toggle" role="switch" aria-checked={selections.film} aria-labelledby="film-toggle-label" onClick={() => { setChoices(previous => ({ ...previous, [tier.id]: { ...selections, film: !selections.film } })); setSaved(false); }}><span /></Button></div>
          {giftSeen && includesGazette(tier.id) && <div className="package-builder-row package-gift-row"><div><span>The Wedding Gazette</span><small>Keepsake Print Edition</small></div><div className="package-gift-control"><small>FREE</small><Button variant="ghost" className="package-toggle" role="switch" aria-label="The Wedding Gazette, included free" aria-checked={true} disabled><span /></Button></div></div>}
          <div className="package-builder-actions"><Button variant="outline" className="package-action" onClick={save}>{saved ? <>SAVED <Check /></> : "SAVE MY SELECTIONS"}</Button><Button variant="outline" className="package-action" disabled={!saved} onClick={request}>REQUEST THIS QUOTE</Button></div>
          {contactError && <p className="package-contact-error">Please allow WhatsApp to open and try again.</p>}
        </>}
      </div>
    </div>}
  </section>;
}