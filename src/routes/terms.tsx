import { createFileRoute } from "@tanstack/react-router";

import { LegalLayout } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Dilux Weddings" },
      {
        name: "description",
        content:
          "The terms that apply when you use the Dilux Weddings website or book our services.",
      },
      { property: "og:title", content: "Terms & Conditions — Dilux Weddings" },
      {
        property: "og:description",
        content:
          "The terms that apply when you use the Dilux Weddings website or book our services.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalLayout title="TERMS & CONDITIONS" updated="September 2026">
      <section className="legal-section">
        <h2>1. About these terms</h2>
        <p>
          These terms apply when you use the Dilux Weddings website or book our services. By using
          the website or booking us, you agree to them.
        </p>
      </section>

      <section className="legal-section">
        <h2>2. Our services</h2>
        <p>
          We provide wedding photography, cinematic wedding films and related services.
          What&rsquo;s included in your booking (events covered, hours, team size, number of
          edited photos, film length and delivery) will be written in your quote or booking
          confirmation.
        </p>
      </section>

      <section className="legal-section">
        <h2>3. Booking and payment</h2>
        <ul>
          <li>
            A booking is confirmed only when we send you a written confirmation and receive the
            advance payment.
          </li>
          <li>
            The advance amount, the remaining payment schedule and any extra charges (travel,
            stay, additional hours) will be mentioned in your quote.
          </li>
          <li>The date is not held for you until the advance is received.</li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>4. Cancellation and rescheduling</h2>
        <ul>
          <li>If you cancel or reschedule, please tell us in writing as early as you can.</li>
          <li>
            The advance payment is non-refundable, since we reserve your date and turn down other
            bookings for it.
          </li>
          <li>
            If you reschedule, we&rsquo;ll try our best to keep your new date, but we can only do so
            if we are free on that date.
          </li>
          <li>
            If we have to cancel because of an emergency, we&rsquo;ll refund what you&rsquo;ve paid
            to us for the services not delivered.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>5. On the wedding day</h2>
        <ul>
          <li>
            We need reasonable access, time and cooperation from the family and other vendors to
            capture your day well.
          </li>
          <li>Please share your schedule and must-have shots or people before the day.</li>
          <li>
            We can&rsquo;t be responsible for missed moments caused by things outside our control,
            such as restricted areas, poor lighting, weather or events that happen out of schedule.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>6. Delivery</h2>
        <ul>
          <li>
            Delivery timelines will be given in your quote. Timelines can shift if selections,
            feedback or payments from your side are delayed.
          </li>
          <li>
            Photos and films are edited in our own style. Our artistic choices on colour, framing
            and editing are part of what you&rsquo;re booking us for.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>7. Copyright and usage</h2>
        <ul>
          <li>
            We own the copyright to all photos and videos we create. All images and videos on
            this website are copyrighted and can&rsquo;t be copied, downloaded, edited or reused
            without our written permission.
          </li>
          <li>
            Once your booking is fully paid, you get personal, non-commercial use of your photos
            and films, like sharing with family and friends and posting on your own social media.
            Please don&rsquo;t sell them or use them commercially without asking us.
          </li>
          <li>
            We may use your photos and films in our portfolio, website, social media and
            promotions, unless you tell us in writing that you&rsquo;d like your wedding kept
            private.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>8. Backups</h2>
        <p>
          We take care to back up your files, but we can&rsquo;t guarantee files will be kept
          forever. Please save your delivered photos and films safely.
        </p>
      </section>

      <section className="legal-section">
        <h2>9. Limitation of liability</h2>
        <p>
          We&rsquo;ll always do our best. If something goes wrong on our side and we can&rsquo;t
          deliver, our responsibility is limited to the amount you&rsquo;ve paid us for that
          service. We&rsquo;re not liable for indirect losses or for things beyond our control.
        </p>
      </section>

      <section className="legal-section">
        <h2>10. Website use</h2>
        <p>
          Please use this website only for lawful purposes. Content on this website is provided for
          information and may be changed at any time without notice.
        </p>
      </section>

      <section className="legal-section">
        <h2>11. Privacy</h2>
        <p>How we handle your information is explained in our Privacy Policy.</p>
      </section>

      <section className="legal-section">
        <h2>12. Governing law</h2>
        <p>
          These terms are governed by the laws of India. Any disputes will be subject to the
          courts of Kerala, India.
        </p>
      </section>

      <section className="legal-section">
        <h2>13. Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The date at the top shows the latest
          version. Your booking is covered by the terms in your confirmed quote.
        </p>
      </section>

      <section className="legal-section">
        <h2>14. Contact</h2>
        <p>Dilux Weddings, Kerala, India</p>
        <p className="legal-contact">
          <a href="mailto:diluxwedding@gmail.com">diluxwedding@gmail.com</a> |{" "}
          <a href="tel:+917012707814">+91 7012707814</a>
        </p>
      </section>
    </LegalLayout>
  );
}
