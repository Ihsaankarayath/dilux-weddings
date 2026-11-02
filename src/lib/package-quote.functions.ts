import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { esc, sendMail } from "./mailer";

const schema = z.object({
  packageName: z.string().trim().min(1).max(40),
  photographers: z.number().int().min(1).max(10),
  hours: z.number().int().min(1).max(24),
  photos: z.number().int().min(50).max(2000),
  film: z.boolean(),
  gift: z.boolean(),
  pdf: z
    .string()
    .min(100)
    .max(4_000_000)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "Invalid PDF payload"),
});

export const submitPackageQuote = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    await sendMail({
      to: "diluxwedding@gmail.com",
      subject: `New package quote request - ${data.packageName}`,
      html: `<div style="font-family:Georgia,serif;font-size:15px;color:#3D3120;line-height:1.7"><h2 style="font-family:Georgia,serif">New package quote request</h2><table cellpadding="6" style="font-family:Georgia,serif;font-size:15px"><tr><td style="color:#8a7a52"><strong>Package</strong></td><td>${esc(data.packageName)}</td></tr><tr><td style="color:#8a7a52"><strong>Photographers</strong></td><td>${data.photographers}</td></tr><tr><td style="color:#8a7a52"><strong>Coverage</strong></td><td>${data.hours} hours</td></tr><tr><td style="color:#8a7a52"><strong>Edited photos</strong></td><td>${data.photos}</td></tr><tr><td style="color:#8a7a52"><strong>Cinematic highlight film</strong></td><td>${data.film ? "Yes" : "No"}</td></tr>${data.gift ? `<tr><td style="color:#8a7a52"><strong>The Wedding Gazette</strong></td><td>Complimentary Keepsake Print Edition</td></tr>` : ""}</table><p>The personalized quote PDF is attached.</p></div>`,
      attachments: [{ filename: `Dilux-Weddings-Quote-${data.packageName}.pdf`, content: data.pdf }],
    });
    return { ok: true as const };
  });
