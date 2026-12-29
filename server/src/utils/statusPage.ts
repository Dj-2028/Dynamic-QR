import type { Response } from "express";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Minimal branded HTML page shown to scanners for unknown or disabled QR codes. */
export function renderStatusPage(res: Response, status: number, title: string, message: string) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${escapeHtml(title)} · FlowQR</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; display:grid; place-items:center; padding:24px;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    background: radial-gradient(1200px 600px at 50% -10%, #e7efe9 0%, #f7f8fa 55%); color:#0f1b2d; }
  .card { width:100%; max-width:420px; background:#fff; border:1px solid #e3e7ee; border-radius:20px;
    padding:40px 32px; text-align:center; box-shadow: 0 1px 2px rgba(15,27,45,.04), 0 12px 32px -12px rgba(15,27,45,.12); }
  .icon { width:56px; height:56px; margin:0 auto 20px; border-radius:16px; display:grid; place-items:center;
    background:#0f1b2d; color:#fff; }
  h1 { font-size:20px; margin:0 0 8px; letter-spacing:-.01em; }
  p { margin:0; color:#5b6678; line-height:1.55; font-size:15px; }
  .brand { margin-top:28px; font-size:12px; color:#8a94a6; letter-spacing:.02em; }
  .brand b { color:#0f1b2d; }
</style>
</head>
<body>
  <main class="card">
    <div class="icon" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4"/></svg>
    </div>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    <div class="brand">Powered by <b>FlowQR</b></div>
  </main>
</body>
</html>`;
  res.status(status).set("Cache-Control", "no-store").type("html").send(html);
}
