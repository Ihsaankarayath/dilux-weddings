const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type MailAttachment = { filename: string; content: string };

export async function sendMail(payload: {
  to: string;
  subject: string;
  html: string;
  attachments?: MailAttachment[];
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
      ...(payload.attachments?.length ? { attachments: payload.attachments } : {}),
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Resend request failed [${response.status}]: ${body}`);
  }
}
