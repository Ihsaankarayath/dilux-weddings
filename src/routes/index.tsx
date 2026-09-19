import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Facebook, Instagram, Menu, Play, X, Youtube } from "lucide-react";

import hero from "@/assets/dilux/hero.webp";
import introCouple from "@/assets/dilux/intro-couple.webp";
import introBalcony from "@/assets/dilux/intro-balcony.webp";
import introBride from "@/assets/dilux/intro-bride.webp";
import laurel from "@/assets/dilux/laurel.webp";
import weddingRed from "@/assets/dilux/wedding-red.webp";
import weddingLights from "@/assets/dilux/wedding-lights.webp";
import weddingHouse from "@/assets/dilux/wedding-house.webp";
import filmCeremony from "@/assets/dilux/film-ceremony.webp";
import filmFamily from "@/assets/dilux/film-family.webp";
import portrait from "@/assets/dilux/portrait.webp";
import signature from "@/assets/dilux/signature.webp";
import test1 from "@/assets/dilux/test-1.webp";
import test2 from "@/assets/dilux/test-2.webp";
import test3 from "@/assets/dilux/test-3.webp";
import test4 from "@/assets/dilux/test-4.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dilux Weddings — Wedding Photography & Films" },
      { name: "description", content: "Kerala's quiet luxury wedding house, creating timeless photographs and cinematic wedding films." },
      { property: "og:title", content: "Dilux Weddings — Wedding Photography & Films" },
      { property: "og:description", content: "Artistic, timeless wedding stories photographed and filmed with care." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiluxPage,
});

const weddings = [
  { image: weddingRed, label: "Shahid & Sana", title: "Simran & Ga - A beautiful union in Kochi", place: "Kochi", year: "2025", mark: true },
  { image: weddingLights, label: "Shahid & Sana", title: "Shahid & Sana - A Love revealed in Calicut", place: "Calicut", year: "2024" },
  { image: weddingHouse, label: "Shahid & Sana", title: "Shahid & Sana - A Candid love story in Kochi", place: "Kannur", year: "2025" },
];

const testimonials = [
  { image: test1, text: "Our photographers were amazing, capturing every moment beautifully. Their talent and dedication gave us stunning photos that we'll treasure for a lifetime.", name: "Ishaan & Priyanka", place: "KERALA.KOCHI" },
  { image: test2, text: "Choosing our wedding photographer was like picking the best seat at a concert - crucial for capturing every moment perfectly. You made it look like a fairy tale! You've managed to capture our moments with equal finesse. We wanted to take a moment to express our heartfelt gratitude for the incredible work you guys did on our wedding day. Your talent and attention to detail were evident in every shot, and we are absolutely thrilled with how the photos turned out.", name: "Labeeb roshan & sahla", place: "KERALA.CALICUT" },
  { image: test3, text: "Wedding day is a dream come true to everyone and for me you guys made it a memorable day. I had some concerns when i thought about how the photography part is going to be for my wedding day. I was doubtful if my family and relatives will be comfortable with your team. But beyond my expectations. each and everyone present there was very happy and indeed found this experience delighiful.", name: "Nihal & Amina", place: "KERALA.KANNUR" },
  { image: test4, text: "Dear Team Dilux, A wedding is that magical experience which happens once in our lives. Holding his hands forever was my dream-come-true moment, and I truly thank you for making it the best. From capturing the most beautiful moments of my big day to taking care of even the smallest details — you absolutely nailed it. The whole crew was incredibly supportive, friendly, full of energy and creative ideas.", name: "Sajuvad & fadiya", place: "KERALA.KANNUR" },
];

function Mark({ pale = false }: { pale?: boolean }) {
  return <span className={pale ? "brand-mark brand-mark-pale" : "brand-mark"}>DL<span>x</span></span>;
}

function Rings() {
  return <span className="rings" aria-hidden="true"><i /><i /><i /><i /></span>;
}

function Navigation({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const links: ReadonlyArray<readonly [string, string]> = [["Home", "home"], ["About", "about"], ["Weddings", "weddings"], ["Films", "films"], ["Testimonials", "testimonials"], ["Contact", "contact"]];
  const go = (id: string) => { setOpen(false); window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80); };
  return (
    <>
      <button className="menu-trigger" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      <div className={`menu-panel ${open ? "menu-panel-open" : ""}`} aria-hidden={!open}>
        <button className="menu-close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        <Mark />
        <nav>{links.map(([label, id]) => <button key={id} onClick={() => go(id)}>{label}</button>)}</nav>
      </div>
    </>
  );
}

function Hero() {
  const [open, setOpen] = useState(false);
  return <section id="home" className="hero"><img src={hero} alt="Bride and groom standing beside a large window" fetchPriority="high" /><Navigation open={open} setOpen={setOpen} /><div className="hero-logo"><Mark /><small>Dilux Weddings</small></div><div className="hero-corner"><Mark /></div></section>;
}

function Intro() {
  return <section id="about" className="intro section-cream reveal">
    <div className="content-shell">
      <h1>BETWEEN WHAT WAS<br/><span><em>and</em> WHAT BEGINS</span></h1>
      <div className="intro-images"><img src={introCouple} alt="Newlyweds embracing" loading="lazy"/><div className="intro-right"><img src={introBalcony} alt="Bride standing on a balcony" loading="lazy"/><small>DLx</small></div></div>
      <div className="intro-copy"><p>For almost a decade Dilux has been creating thousands of memories.<br/>We believe that life’s most beautiful memories aren’t posed — they’re felt. The unsaid glances, joyful tears, bursts of laughter, and quiet moments of love — we don’t just document wedding we live with you. Every story deserves care we make sure your does too</p><div className="gold-line"/><p className="eyebrow">ARTISTIC • TIMELESS • LUXE</p><Mark pale /></div>
      <img className="intro-bride" src={introBride} alt="Bride in a beaded veil leaning against a wall" loading="lazy"/>
    </div>
  </section>;
}

function Statement() {
  return <section className="statement section-cream reveal"><div className="content-shell"><h2>Kerala’s first<br/>Quiet <em>LUXURY</em> Wedding house.</h2><div className="gold-line"/><p>From our early days, we set out to refine the way weddings are photographed, filmed, and felt forever. Everything that happened between what was and what begins makes weddings unforgettable.</p><p className="eyebrow">QUIETLY OBSESSED. DEEPLY FELT.</p><img src={laurel} alt="" className="laurel" loading="lazy"/></div></section>;
}

function Weddings() {
  return <section id="weddings" className="weddings reveal"><div className="content-shell"><h2>Our <em>real</em><br/>weddings</h2><div className="light-line"/>{weddings.map((w, index) => <article className="wedding-card" key={w.title}><p className="wedding-label">{w.label}</p><div className="wedding-image"><img src={w.image} alt={w.title} loading="lazy"/>{w.mark && <Mark />}</div><h3>{w.title}</h3><p className="wedding-place">{w.place}<br/><span>{w.year}</span></p>{index === 1 && <div className="ghost-mark"><Mark /></div>}</article>)}</div></section>;
}

function PlayCard({ image, alt, onPlay }: { image: string; alt: string; onPlay: () => void }) {
  return <button className="play-card" onClick={onPlay} aria-label={`Play ${alt}`}><img src={image} alt={alt} loading="lazy"/><span className="play-icon"><Play fill="currentColor"/></span><small>DLx</small></button>;
}

function Films() {
  const [video, setVideo] = useState(false);
  return <section id="films" className="films reveal"><div className="content-shell"><p className="film-label">WEDDING FILMS</p><PlayCard image={filmCeremony} alt="outdoor wedding ceremony film" onPlay={() => setVideo(true)}/><h2>Every <em>wedding</em><br/>has a soul.</h2><p>Films that feel. Stills that speak.<br/>Crafted with cinematic<br/>Emotion and timeless beauty.</p><PlayCard image={filmFamily} alt="family wedding celebration film" onPlay={() => setVideo(true)}/><h2>Cinematic stories<br/>heartfelt emotion.</h2><p>Where intimate love stories<br/>are directed into timeless cinematic legacies.</p></div>{video && <div className="video-modal" role="dialog" aria-modal="true" aria-label="Wedding film"><button onClick={() => setVideo(false)} aria-label="Close video"><X/></button><div><p>Wedding film</p><a href="https://www.youtube.com/" target="_blank" rel="noreferrer">Watch on YouTube</a></div></div>}</section>;
}

function QuoteSection() {
  return <section className="quote-section reveal"><div className="quote-wrap"><span className="quote-mark">”</span><img className="signature" src={signature} alt="Aboobacker Sideeq signature" loading="lazy"/><img className="portrait" src={portrait} alt="Aboobacker Sideeq" loading="lazy"/><blockquote>The Best Thing About<br/><span>Memories,</span> Is Making Them.</blockquote><cite>~ Aboobacker Sideeq</cite></div></section>;
}

function Testimonials() {
  return <section id="testimonials" className="testimonials section-cream reveal"><div className="content-shell"><div className="testimonial-heading"><h2>CLIENT<br/>TESTIM<span><Rings/></span>NIALS</h2><div className="gold-line"/><p className="eyebrow">Nice Things People Said About Us.</p><div className="ghost-mark"><Mark /></div></div><div className="testimonial-list">{testimonials.map(t => <article key={t.name} className="testimonial-card"><img src={t.image} alt={t.name} loading="lazy"/><p>{t.text}</p><h3>{t.name}</h3><small>{t.place}</small><div className="stars" aria-label="5 out of 5 stars">★★★★★</div><div className="card-rings" aria-hidden="true"/></article>)}</div></div></section>;
}

function Contact() {
  return <section id="contact" className="contact section-cream reveal"><h2>GET IN T<span><Rings/></span>UCH</h2><div className="gold-line"/></section>;
}

function Footer() {
  return <footer><div className="footer-logo">DILU<span>X<Rings/></span><small>WEDDINGS</small></div><p>Let us tell your story</p><div className="footer-line"/><a className="quote-link" href="https://wa.me/917012707814" target="_blank" rel="noreferrer">Get Quotes</a><div className="footer-contact"><a href="mailto:diluxwedding@gmail.com">diluxwedding@gmail.com</a><a href="tel:+917012707814">+91 7012707814</a></div><div className="socials"><a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer"><Youtube/></a><a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram/></a><a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer"><Facebook/></a></div><p className="locations">Kerala | Bangalore | Dubai</p><div className="legal"><p>All Images and Videos Are Copyrighted © 2025</p><p>Dilux Weddings - ESTD 2019</p><a href="mailto:diluxwedding@gmail.com?subject=Privacy%20Policy">Privacy Policy</a></div></footer>;
}

function WhatsApp() {
  return <a className="whatsapp" href="https://wa.me/917012707814" target="_blank" rel="noreferrer" aria-label="Chat with Dilux Weddings on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4a12 12 0 0 0-10.3 18.2L4 28l6-1.6A12 12 0 1 0 16 4Zm0 2.2a9.8 9.8 0 0 1 0 19.6 9.7 9.7 0 0 1-5-1.4l-3.5.9 1-3.4A9.8 9.8 0 0 1 16 6.2Zm-3 4.4c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.3 2.5 1 3 .8 3.6.7.5 0 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.7-.5l-2.3-1c-.3-.2-.6-.1-.8.2l-1 1.2c-.2.3-.4.3-.8.1a8 8 0 0 1-2.3-1.4 8.7 8.7 0 0 1-1.6-2c-.2-.4 0-.6.1-.8l.5-.6.3-.6c.1-.2 0-.5 0-.7l-1-2.4c-.3-.6-.6-.5-.8-.5Z"/></svg></a>;
}

function DiluxPage() {
  useEffect(() => { const observer = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add("is-visible")), { threshold: .08 }); document.querySelectorAll(".reveal").forEach(el => observer.observe(el)); return () => observer.disconnect(); }, []);
  return <main><Hero/><Intro/><Statement/><Weddings/><Films/><QuoteSection/><Testimonials/><Contact/><Footer/><WhatsApp/></main>;
}