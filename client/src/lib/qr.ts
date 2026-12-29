import QRCodeLib from "qrcode";

/** High contrast + 4-module quiet zone, per spec. Error correction M is a good default for print. */
const BASE_OPTIONS = {
  errorCorrectionLevel: "M" as const,
  margin: 4,
  color: { dark: "#0b1424", light: "#ffffff" },
};

export async function generateQRSvg(content: string): Promise<string> {
  return QRCodeLib.toString(content, { ...BASE_OPTIONS, type: "svg" });
}

export async function generateQRPngDataUrl(content: string, size = 1024): Promise<string> {
  return QRCodeLib.toDataURL(content, { ...BASE_OPTIONS, width: size, type: "image/png" });
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "qr-code"
  );
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadPng(content: string, name: string) {
  const dataUrl = await generateQRPngDataUrl(content, 1024);
  triggerDownload(dataUrl, `${slugify(name)}.png`);
}

export async function downloadSvg(content: string, name: string) {
  const svg = await generateQRSvg(content);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  triggerDownload(url, `${slugify(name)}.svg`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return (u.protocol === "http:" || u.protocol === "https:") && !!u.hostname;
  } catch {
    return false;
  }
}
