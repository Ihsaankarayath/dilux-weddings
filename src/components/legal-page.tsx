import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { SiteFooter } from "./site-footer";

export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="legal-page">
      <div className="legal-top">
        <Link to="/" className="legal-mark" aria-label="Dilux Weddings — home">
          <span className="brand-mark legal-brand">
            DL<span>x</span>
          </span>
        </Link>
      </div>
      <div className="legal-wrap">
        <header className="legal-head">
          <h1>{title}</h1>
          <div className="gold-line" />
          <p className="legal-updated">Last updated: {updated}</p>
        </header>
        <div className="legal-body">{children}</div>
        <div className="legal-back">
          <Link to="/">&larr; Back to home</Link>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
