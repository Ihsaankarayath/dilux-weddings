import { createFileRoute } from "@tanstack/react-router";

import { LegalLayout } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Dilux Weddings" },
      {
        name: "description",
        content:
          "How Dilux Weddings collects, uses and protects your personal information.",
      },
      { property: "og:title", content: "Privacy Policy — Dilux Weddings" },
      {
        property: "og:description",
        content:
          "How Dilux Weddings collects, uses and protects your personal information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalLayout title="PRIVACY POLICY" updated="September 2026">
      <section className="legal-section">
        <h2>1. Who we are</h2>
        <p>
          Dilux Weddings (&ldquo;Dilux&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a wedding
          photography and films studio based in Kerala, also working in Bangalore and Dubai. You can
          reach us at diluxwedding@gmail.com or +91 7012707814.
        </p>
      </section>

      <section className="legal-section">
        <h2>2. What we collect</h2>
        <ul>
          <li>
            Details you give us: when you send an enquiry we collect your name, phone number,
            email, wedding date, location and your message.
          </li>
          <li>Messages you send us on WhatsApp, email or phone.</li>
          <li>
            Basic technical data like your device type, browser and pages visited, so we can keep
            the website working well.
          </li>
          <li>
            Photos and videos taken at your wedding, if you book us (covered in our Terms).
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>3. Why we use it</h2>
        <ul>
          <li>To reply to your enquiry and send you quotes</li>
          <li>To plan and deliver your wedding coverage</li>
          <li>To improve our website and services</li>
          <li>To keep our records and meet legal requirements</li>
        </ul>
        <p>We don&rsquo;t sell your personal information to anyone.</p>
      </section>

      <section className="legal-section">
        <h2>4. Who we share it with</h2>
        <p>
          Only people who help us run our business, like our hosting and database provider, our
          email service, and our own team of photographers, videographers and editors. They can
          use your information only to do their job for us. We may also share information if the
          law requires it.
        </p>
      </section>

      <section className="legal-section">
        <h2>5. Wedding photos and videos</h2>
        <p>
          If we photograph or film your wedding, we treat those files with care. We only show them
          publicly (on our website, Instagram, YouTube, Facebook or in our portfolio) if you have
          agreed to it. If you&rsquo;d rather your wedding stays private, tell us and we&rsquo;ll
          respect that.
        </p>
      </section>

      <section className="legal-section">
        <h2>6. Cookies</h2>
        <p>
          Our website uses only basic cookies or similar tools that it needs to work. If we add
          analytics later, we&rsquo;ll update this page.
        </p>
      </section>

      <section className="legal-section">
        <h2>7. Third-party links</h2>
        <p>
          Our website links to WhatsApp, YouTube, Instagram and Facebook. They have their own
          privacy policies and we&rsquo;re not responsible for how they handle your data.
        </p>
      </section>

      <section className="legal-section">
        <h2>8. How long we keep it</h2>
        <p>
          We keep enquiry details for as long as we need them to talk to you and deliver our
          service, and afterwards only as long as we need for our records or the law. Then we
          delete them.
        </p>
      </section>

      <section className="legal-section">
        <h2>9. Keeping it safe</h2>
        <p>
          We take sensible steps to protect your information, such as password-protected access
          and secure storage. No website can be 100% secure, but we do our best.
        </p>
      </section>

      <section className="legal-section">
        <h2>10. Your rights</h2>
        <p>
          You can ask us to show you the information we hold about you, correct it, or delete it.
          You can also ask us to stop contacting you. Email us at diluxwedding@gmail.com and
          we&rsquo;ll get back to you.
        </p>
      </section>

      <section className="legal-section">
        <h2>11. Children</h2>
        <p>
          Our website is meant for adults planning a wedding. We don&rsquo;t knowingly collect
          information from children.
        </p>
      </section>

      <section className="legal-section">
        <h2>12. Changes to this policy</h2>
        <p>
          We may update this policy from time to time. The date at the top shows when it was last
          changed.
        </p>
      </section>

      <section className="legal-section">
        <h2>13. Contact</h2>
        <p>Dilux Weddings, Kerala, India</p>
        <p className="legal-contact">
          <a href="mailto:diluxwedding@gmail.com">diluxwedding@gmail.com</a> |{" "}
          <a href="tel:+917012707814">+91 7012707814</a>
        </p>
      </section>
    </LegalLayout>
  );
}
