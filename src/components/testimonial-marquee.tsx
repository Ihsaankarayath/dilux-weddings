import { useTestimonialMarquee } from "@/hooks/use-testimonial-marquee";
import { TESTIMONIAL_SPEED_PX_PER_SECOND } from "@/lib/testimonial-motion";

type Testimonial = { image: string; text: string; name: string; place: string };

function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return <article className="testimonial-card"><img src={t.image} alt={t.name} loading="lazy"/><p>{t.text}</p><h3>{t.name}</h3><small>{t.place}</small><div className="stars" aria-label="5 out of 5 stars">★★★★★</div><div className="card-rings" aria-hidden="true"/></article>;
}

function Column({ entries, index, mobile = false }: { entries: Testimonial[]; index: number; mobile?: boolean }) {
  const { viewportRef, trackRef, cycleRef, copies } = useTestimonialMarquee(TESTIMONIAL_SPEED_PX_PER_SECOND, JSON.stringify(entries));
  return <div ref={viewportRef} className={`testimonial-marquee-column ${mobile ? "testimonial-marquee-mobile" : "testimonial-marquee-desktop"}`} tabIndex={0} role="region" aria-label={mobile ? "Client testimonials" : `Client testimonials, column ${index + 1}`}>
    <div ref={trackRef} className="testimonial-marquee-track">
      {Array.from({ length: copies }, (_, copy) => <div key={copy} ref={copy === 0 ? cycleRef : undefined} className="testimonial-marquee-cycle" aria-hidden={copy > 0 ? true : undefined}>
        {entries.map((entry, i) => <TestimonialCard key={`${entry.name}-${i}`} testimonial={entry}/>)}
      </div>)}
    </div>
  </div>;
}

export function TestimonialMarquee({ entries }: { entries: Testimonial[] }) {
  if (entries.length === 0) return null;
  const columns = [entries.filter((_, i) => i % 2 === 0), entries.filter((_, i) => i % 2 === 1)];
  return <div className="testimonial-list">{columns.map((column, index) => <Column key={index} entries={column.length ? column : entries} index={index}/>)}<Column entries={entries} index={0} mobile/></div>;
}