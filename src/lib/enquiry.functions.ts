import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  partnerName: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().min(8).max(30),
  email: z.string().trim().email().max(255),
  weddingDays: z
    .array(
      z.object({
        date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
        event: z.string().trim().max(60).optional().default(""),
      }),
    )
    .min(1)
    .max(10),
  location: z.enum(["Kerala", "Bangalore", "Dubai", "Other"]),
  otherLocation: z.string().trim().max(120).optional().default(""),
  services: z.array(z.string().trim().max(40)).max(8).default([]),
  message: z.string().trim().max(2000).optional().default(""),
  venueName: z.string().trim().max(200).optional().default(""),
  venueLat: z.number().min(-90).max(90).nullable().optional().default(null),
  venueLng: z.number().min(-180).max(180).nullable().optional().default(null),
  venueLink: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https:\/\//i.test(v), "Invalid link")
    .optional()
    .default(""),
  honeypot: z.string().max(0).optional().default(""),
});

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

async function sendMail(payload: {
  to: string;
  subject: string;
  html: string;
}) {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const resendKey = process.env["RESEND_API_KEY"];
  if (!lovableKey || !resendKey) {
    console.error("Email keys missing; skipping send");
    return;
  }
  const response = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({
      from: "Dilux Weddings <onboarding@resend.dev>",
      to: [payload.to],
      subject: payload.subject,
      html: payload.html,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Resend request failed [${response.status}]: ${body}`);
  }
}

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const place =
      data.location === "Other" && data.otherLocation
        ? `Other — ${data.otherLocation}`
        : data.location;

    const days = [...data.weddingDays].sort((a, b) => a.date.localeCompare(b.date));
    const pretty = (value: string) => {
      const [y, m, d] = value.split("-").map(Number);
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return y && m && d ? `${d} ${months[m - 1]} ${y}` : value;
    };
    const dateList = days
      .map((day) => (day.event ? `${pretty(day.date)} (${day.event})` : pretty(day.date)))
      .join(", ");

    const hasCoords = data.venueLat != null && data.venueLng != null;
    const venueLink = data.venueLink
      ? data.venueLink
      : hasCoords
        ? `https://www.google.com/maps?q=${data.venueLat},${data.venueLng}`
        : "";

    const { error } = await supabase.from("enquiries").insert({
      name: data.name,
      partner_name: data.partnerName || null,
      phone: data.phone,
      email: data.email,
      wedding_date: days[0]!.date,
      wedding_dates: days.map((day) => ({ date: day.date, event: day.event || null })),
      location: data.location,
      other_location: data.otherLocation || null,
      services: data.services,
      message: data.message || null,
      venue_name: data.venueName || null,
      venue_lat: data.venueLink ? null : hasCoords ? data.venueLat : null,
      venue_lng: data.venueLink ? null : hasCoords ? data.venueLng : null,
      venue_map_link: venueLink || null,
    });
    if (error) {
      console.error("Enquiry insert failed", error);
      throw new Error("Could not save enquiry");
    }

    const rows: Array<[string, string]> = [
      ["Name", data.name],
      ["Partner's name", data.partnerName || "—"],
      ["Phone / WhatsApp", data.phone],
      ["Email", data.email],
      ["Wedding dates", dateList],
      ["Wedding location", place],
      ["Venue location", "__VENUE__"],
      ["Needs", data.services.length ? data.services.join(", ") : "—"],
      ["About their day", data.message || "—"],
    ];

    await sendMail({
      to: "diluxwedding@gmail.com",
      subject:
        days.length > 1
          ? `New enquiry from ${data.name} - ${pretty(days[0]!.date)} (+${days.length - 1} more days)`
          : `New enquiry from ${data.name} - ${pretty(days[0]!.date)}`,
      html: `<h2 style="font-family:Georgia,serif">New enquiry</h2><table cellpadding="6" style="font-family:Georgia,serif;font-size:15px">${rows
        .map(
          ([label, value]) =>
            `<tr><td style="color:#8a7a52"><strong>${esc(label)}</strong></td><td>${
              value === "__VENUE__"
                ? venueLink
                  ? `<a href="${esc(venueLink).replace(/"/g, "&quot;")}" style="color:#B8963E">${esc(data.venueName || venueLink)}</a>`
                  : "Not provided"
                : esc(value)
            }</td></tr>`,
        )
        .join("")}</table>`,
    });

    await sendMail({
      to: data.email,
      subject: "Thank you for reaching out to Dilux Weddings",
      html: `<div style="font-family:Georgia,serif;font-size:16px;color:#3D3120;line-height:1.7"><p>Dear ${esc(
        data.name,
      )},</p><p>Thank you for reaching out to Dilux Weddings. We'll get back to you shortly.</p><p style="color:#B8963E">— Dilux Weddings<br/>Kerala | Bangalore | Dubai</p></div>`,
    });

    return { ok: true as const };
  });
