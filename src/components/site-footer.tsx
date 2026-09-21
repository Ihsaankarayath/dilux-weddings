import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Youtube } from "lucide-react";

function Rings() {
  return (
    <span className="rings" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <div className="footer-logo">
        DILU<span>X<Rings /></span>
        <small>WEDDINGS</small>
      </div>
      <p>Let us tell your story</p>
      <div className="footer-line" />
      <a
        className="quote-link"
        href="/#booking"
        onClick={(event) => {
          const target = document.getElementById("booking");
          if (!target) return;
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      >
        Get Quotes
      </a>
      <div className="footer-contact">
        <a href="mailto:diluxwedding@gmail.com">diluxwedding@gmail.com</a>
        <a href="tel:+917012707814">+91 7012707814</a>
      </div>
      <div className="socials">
        <a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer">
          <Youtube />
        </a>
        <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer">
          <Instagram />
        </a>
        <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer">
          <Facebook />
        </a>
      </div>
      <p className="locations">Kerala | Bangalore | Dubai</p>
      <div className="legal">
        <p>All Images and Videos Are Copyrighted © 2025</p>
        <p>Dilux Weddings - ESTD 2019</p>
        <div className="legal-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
