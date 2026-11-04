import type { Selections } from "./packages";

export type QuotePdfInput = {
  packageName: string;
  photographers: number;
  hours: number;
  photos: number;
  film: boolean;
  gift: boolean;
};

// Same palette and diagonal metallic gradient stops as --metallic-gold in src/styles.css.
const CREAM = "#F3EBDC";
const BROWN = "#3D3120";
const STOPS: Array<[number, string]> = [
  [0, "#B8963E"],
  [0.19, "#B8AB8F"],
  [0.34, "#F8F2E6"],
  [0.53, "#B8963E"],
  [0.69, "#B8AB8F"],
  [0.83, "#F3EBDC"],
  [1, "#B8963E"],
];

function roundedRectPath(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(0, 0, w, h, r);
    return;
  }
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
}

export async function buildQuotePdf(input: QuotePdfInput): Promise<string> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = 595.28;
  const H = 841.89;
  const M = 26;
  const PW = W - M * 2;
  const PH = H - M * 2;
  const R = 24;
  const cx = W / 2;

  doc.setFillColor(CREAM);
  doc.rect(0, 0, W, H, "F");

  if (typeof document !== "undefined") {
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(PW * scale);
    canvas.height = Math.round(PH * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.save();
      roundedRectPath(ctx, canvas.width, canvas.height, R * scale);
      ctx.clip();
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      for (const [stop, color] of STOPS) gradient.addColorStop(stop, color);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      ctx.strokeStyle = BROWN;
      ctx.lineWidth = 1.2 * scale;
      ctx.save();
      ctx.translate(0.6 * scale, 0.6 * scale);
      roundedRectPath(ctx, canvas.width - 1.2 * scale, canvas.height - 1.2 * scale, R * scale);
      ctx.stroke();
      ctx.restore();
      (doc.addImage as (image: string, format: string, x: number, y: number, width: number, height: number) => void)(
        // JPEG keeps the gradient panel small (PNG of a full-page gradient is ~7 MB and
        // would exceed the quote-request payload limit); text is drawn as vector on top.
        canvas.toDataURL("image/jpeg", 0.92),
        "JPEG",
        M,
        M,
        PW,
        PH,
      );
    } else {
      doc.setFillColor("#B8963E");
      doc.roundedRect(M, M, PW, PH, R, R, "F");
    }
  } else {
    doc.setFillColor("#B8963E");
    doc.roundedRect(M, M, PW, PH, R, R, "F");
  }

  doc.setTextColor(BROWN);

  // Header
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("DILUX WEDDINGS", cx, 100, { align: "center", charSpace: 3 });
  doc.setFontSize(8.5);
  doc.text("Kerala | Bangalore | Dubai", cx, 120, { align: "center", charSpace: 1.5 });

  // Title
  doc.setFont("times", "italic");
  doc.setFontSize(30);
  doc.text("Your Custom Quote", cx, 186, { align: "center" });
  doc.setDrawColor(BROWN);
  doc.setLineWidth(0.75);
  doc.line(cx - 60, 206, cx + 60, 206);

  // Package badge + name
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(input.packageName.toUpperCase(), cx, 250, { align: "center", charSpace: 3 });
  doc.setFont("times", "italic");
  doc.setFontSize(26);
  doc.text(input.packageName, cx, 286, { align: "center" });

  // Inset details box
  const boxX = 118;
  const boxW = W - boxX * 2;
  const boxY = 330;
  const rowH = 34;
  const padTop = 30;
  const padX = 22;
  const rows = 4 + (input.gift ? 1 : 0);
  const boxH = padTop + rows * rowH + (input.gift ? 18 : 0) + 12;
  const gstate = (doc as unknown as { GState: new (options: { opacity: number }) => object }).GState;
  doc.saveGraphicsState?.();
  doc.setGState(new gstate({ opacity: 0.55 }) as never);
  doc.setFillColor(CREAM);
  doc.roundedRect(boxX, boxY, boxW, boxH, 10, 10, "F");
  doc.setGState(new gstate({ opacity: 1 }) as never);
  doc.restoreGraphicsState?.();

  const labelText = (text: string, y: number) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(text, boxX + padX, y);
  };
  const valueText = (text: string, y: number) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(text, boxX + boxW - padX, y, { align: "right" });
  };

  let y = boxY + padTop + 8;
  labelText("Photographers", y);
  valueText(String(input.photographers), y);
  y += rowH;
  labelText("Coverage", y);
  valueText(`${input.hours} hours`, y);
  y += rowH;
  labelText("Edited photos", y);
  valueText(String(input.photos), y);
  y += rowH;
  labelText("Cinematic highlight film", y);
  valueText(input.film ? "Yes" : "No", y);
  y += rowH;
  if (input.gift) {
    labelText("The Wedding Gazette", y);
    valueText("Complimentary", y);
    doc.setFont("times", "bolditalic");
    doc.setFontSize(9.5);
    doc.text("Keepsake Print Edition", boxX + padX, y + 14);
    y += rowH;
  }

  // Footer
  let fy = boxY + boxH + 46;
  doc.setFont("times", "italic");
  doc.setFontSize(12);
  doc.text("This is a personalized estimate.", cx, fy, { align: "center" });
  fy += 22;
  doc.text("Our team will reach out shortly to confirm availability.", cx, fy, { align: "center" });
  fy += 28;
  doc.setLineWidth(0.75);
  doc.line(cx - 70, fy, cx + 70, fy);
  fy += 28;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text("diluxwedding@gmail.com | +91 7012707814", cx, fy, { align: "center" });
  fy += 22;
  doc.setFontSize(8.5);
  doc.text("Dilux Weddings — ESTD 2019", cx, fy, { align: "center", charSpace: 1.5 });

  const bytes = new Uint8Array(doc.output("arraybuffer"));
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
