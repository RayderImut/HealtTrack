(function (global) {
  "use strict";

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawWrapped(ctx, text, x, y, maxWidth, lineHeight) {
    const lines = wrapText(ctx, text, maxWidth);
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
    return lines.length * lineHeight;
  }

  // Render a complete, structured, high-resolution health report onto an offscreen Canvas
  function renderReportCanvas(p) {
    const W = 1200;
    const PAD = 48;
    const CONTENT_W = W - PAD * 2;
    const isId = p.lang === "id";

    // Pre-calculate dynamic height using a scratch context for text wrapping
    const scratch = document.createElement("canvas").getContext("2d");
    scratch.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const summaryLines = wrapText(scratch, p.statusSummary, CONTENT_W - 64);

    let actionsHeight = 0;
    p.actions.forEach((act) => {
      const l = wrapText(scratch, act, CONTENT_W - 88);
      actionsHeight += l.length * 26 + 10;
    });

    const breakdownHeight = p.breakdown.length * 38 + 44;
    const totalH =
      180 + // header banner
      235 + // gauge + core 4 metrics
      90 + summaryLines.length * 26 + // status summary
      breakdownHeight + 36 + // breakdown card
      64 + actionsHeight + 28 + // priority actions card
      230 + // nutrition + macros card
      175 + // body composition & HR card
      245 + // comparison table card
      115; // disclaimer + footer

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = Math.ceil(totalH);
    const ctx = canvas.getContext("2d");

    // Solid light editorial background (great for PNG, JPG, and A4 PDF!)
    ctx.fillStyle = "#f2f8f7";
    ctx.fillRect(0, 0, W, canvas.height);

    let y = PAD;

    // 1. BRANDED GRADIENT HEADER BANNER
    const hdrH = 124;
    const hdrGrad = ctx.createLinearGradient(PAD, y, W - PAD, y + hdrH);
    hdrGrad.addColorStop(0, "#0d8f75");
    hdrGrad.addColorStop(0.55, "#18b892");
    hdrGrad.addColorStop(1, "#2563eb");
    ctx.fillStyle = hdrGrad;
    roundRect(ctx, PAD, y, CONTENT_W, hdrH, 24);
    ctx.fill();

    // Brand mark
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    roundRect(ctx, PAD + 28, y + 32, 58, 58, 16);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 32px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("H", PAD + 57, y + 72);

    ctx.textAlign = "left";
    ctx.font = '800 30px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText("HealthTrack", PAD + 104, y + 58);
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(
      isId ? "Laporan Lengkap Analisis Kesehatan Mandiri" : "Complete Self-Reported Wellness Report",
      PAD + 104,
      y + 86
    );

    // Date & Mode badge on right
    ctx.textAlign = "right";
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText(p.dateLabel, W - PAD - 28, y + 54);
    ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillText(p.modeLabel, W - PAD - 28, y + 80);
    ctx.textAlign = "left";

    y += hdrH + 22;

    // 2. GAUGE + CORE METRICS ROW
    const rowH = 212;
    const gaugeCardW = 290;
    const metricsX = PAD + gaugeCardW + 20;
    const metricsW = CONTENT_W - gaugeCardW - 20;

    // Gauge card
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, gaugeCardW, rowH, 22);
    ctx.fill();
    ctx.stroke();

    const gx = PAD + gaugeCardW / 2;
    const gy = y + 96;
    const gr = 64;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.strokeStyle = "#e6f0ee";
    ctx.lineWidth = 14;
    ctx.stroke();

    const startA = -Math.PI / 2;
    const endA = startA + (Math.PI * 2 * p.totalScore) / 100;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, startA, endA);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.lineCap = "butt";

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f2625";
    ctx.font = '800 34px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(`${p.totalScore}%`, gx, gy + 10);
    ctx.fillStyle = p.accent;
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(p.levelLabel, gx, y + rowH - 22);
    ctx.textAlign = "left";

    // 4 Core Metric Cards (2x2 grid)
    const mGap = 16;
    const mCardW = (metricsW - mGap) / 2;
    const mCardH = (rowH - mGap) / 2;
    const coreCards = [
      { label: isId ? "Indeks Massa Tubuh (BMI)" : "Body Mass Index (BMI)", val: p.bmiText, sub: p.bmiSub },
      { label: isId ? "Berat Badan Ideal" : "Ideal Weight Range", val: p.idealWeightText, sub: p.idealWeightSub },
      { label: isId ? "Target Air Personal" : "Personal Water Target", val: p.waterTargetText, sub: p.waterTargetSub },
      { label: isId ? "Tidur · Langkah · Mood" : "Sleep · Steps · Mood", val: p.dailyQuickText, sub: p.moodText }
    ];

    coreCards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = metricsX + col * (mCardW + mGap);
      const cy = y + row * (mCardH + mGap);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#d9ebe7";
      ctx.lineWidth = 2;
      roundRect(ctx, cx, cy, mCardW, mCardH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#526b69";
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(c.label, cx + 18, cy + 28);

      ctx.fillStyle = "#0f2625";
      ctx.font = '800 24px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(c.val, cx + 18, cy + 60);

      ctx.fillStyle = "#526b69";
      ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(c.sub, cx + 18, cy + 84);
    });

    y += rowH + 20;

    // 3. STATUS SUMMARY CARD
    const sumH = 72 + summaryLines.length * 26;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, sumH, 20);
    ctx.fill();
    ctx.stroke();

    // Left accent bar
    ctx.fillStyle = p.accent;
    roundRect(ctx, PAD, y, 8, sumH, 4);
    ctx.fill();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 21px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(p.statusTitle, PAD + 28, y + 36);

    ctx.fillStyle = "#3f5856";
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    drawWrapped(ctx, p.statusSummary, PAD + 28, y + 66, CONTENT_W - 56, 26);

    y += sumH + 20;

    // 4. SCORE BREAKDOWN CARD
    const bdH = p.breakdown.length * 38 + 52;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, bdH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 19px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(isId ? "Rincian Skor per Kategori" : "Score Breakdown by Category", PAD + 26, y + 36);

    p.breakdown.forEach((b, idx) => {
      const by = y + 66 + idx * 38;
      ctx.fillStyle = "#2d4543";
      ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(b.label, PAD + 26, by + 6);

      const barX = PAD + 175;
      const barW = CONTENT_W - 275;
      ctx.fillStyle = "#e8f1ef";
      roundRect(ctx, barX, by - 8, barW, 16, 8);
      ctx.fill();

      const fillW = Math.max(12, (barW * b.score) / 100);
      ctx.fillStyle = b.score >= 75 ? "#18b892" : b.score >= 50 ? "#3b82f6" : "#e06d44";
      roundRect(ctx, barX, by - 8, fillW, 16, 8);
      ctx.fill();

      ctx.textAlign = "right";
      ctx.fillStyle = "#0f2625";
      ctx.font = '800 16px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(`${b.score}%`, W - PAD - 26, by + 6);
      ctx.textAlign = "left";
    });

    y += bdH + 20;

    // 5. TOP 3 PRIORITY ACTIONS
    const actCardH = 56 + actionsHeight + 18;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, actCardH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 19px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(isId ? "Aksi Prioritas Untukmu" : "Top Priority Actions", PAD + 26, y + 36);

    let ay = y + 66;
    p.actions.forEach((act, idx) => {
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(PAD + 34, ay - 6, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#243b39";
      ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
      const used = drawWrapped(ctx, act, PAD + 52, ay, CONTENT_W - 84, 26);
      ay += used + 10;
    });

    y += actCardH + 20;

    // 6. NUTRITION (BMR, TDEE, GOAL, MACROS)
    const nutH = 210;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, nutH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 19px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(isId ? "Estimasi Kalori & Makronutrisi Harian" : "Daily Calories & Macronutrients", PAD + 26, y + 36);

    const nItems = [
      { label: "BMR", val: p.bmrText },
      { label: "TDEE", val: p.tdeeText },
      { label: isId ? "Target Kalori" : "Goal Calories", val: p.targetCalText },
      { label: isId ? "Protein" : "Protein", val: p.proteinText, color: "#18b892" },
      { label: isId ? "Karbohidrat" : "Carbs", val: p.carbsText, color: "#3b82f6" },
      { label: isId ? "Lemak" : "Fat", val: p.fatText, color: "#f59e0b" }
    ];
    const colW = (CONTENT_W - 52 - 5 * 14) / 6;
    nItems.forEach((it, idx) => {
      const nx = PAD + 26 + idx * (colW + 14);
      const ny = y + 58;
      ctx.fillStyle = "#f4faf9";
      roundRect(ctx, nx, ny, colW, 92, 14);
      ctx.fill();

      ctx.fillStyle = it.color || "#526b69";
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(it.label, nx + 14, ny + 30);

      ctx.fillStyle = "#0f2625";
      ctx.font = '800 21px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(it.val, nx + 14, ny + 66);
    });

    // Macro visual bar
    const mbX = PAD + 26;
    const mbY = y + 168;
    const mbW = CONTENT_W - 52;
    const pW = Math.round((mbW * p.macroPct.p) / 100);
    const cW = Math.round((mbW * p.macroPct.c) / 100);
    const fW = Math.max(0, mbW - pW - cW);
    ctx.fillStyle = "#18b892";
    roundRect(ctx, mbX, mbY, pW - 3, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#3b82f6";
    roundRect(ctx, mbX + pW, mbY, cW - 3, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    roundRect(ctx, mbX + pW + cW, mbY, fW, 14, 7);
    ctx.fill();

    y += nutH + 20;

    // 7. BODY COMPOSITION & HEART RATE
    const bcH = 156;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, bcH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 19px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(isId ? "Komposisi Tubuh & Zona Detak Jantung" : "Body Composition & Heart Rate Zones", PAD + 26, y + 36);

    const bcItems = [
      { label: "WHtR", val: p.whtrText },
      { label: isId ? "Lemak Tubuh (US Navy)" : "Body Fat (US Navy)", val: p.bodyFatText },
      { label: isId ? "Zona Detak Jantung" : "Training HR Zones", val: p.hrZoneText }
    ];
    const bcW = (CONTENT_W - 52 - 28) / 3;
    bcItems.forEach((it, idx) => {
      const bx = PAD + 26 + idx * (bcW + 14);
      const by = y + 56;
      ctx.fillStyle = "#f4faf9";
      roundRect(ctx, bx, by, bcW, 78, 14);
      ctx.fill();

      ctx.fillStyle = "#526b69";
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(it.label, bx + 16, by + 28);

      ctx.fillStyle = "#0f2625";
      ctx.font = '700 16px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(it.val, bx + 16, by + 56);
    });

    y += bcH + 20;

    // 8. CURRENT VS TARGET COMPARISON TABLE
    const tblH = 228;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d9ebe7";
    ctx.lineWidth = 2;
    roundRect(ctx, PAD, y, CONTENT_W, tblH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f2625";
    ctx.font = '800 19px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(isId ? "Perbandingan Saat Ini vs Target Ideal" : "Current vs Ideal Target Comparison", PAD + 26, y + 36);

    const cols = [PAD + 26, PAD + 310, PAD + 570, PAD + 840];
    ctx.fillStyle = "#526b69";
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    const headers = isId
      ? ["METRIK", "SAAT INI", "TARGET IDEAL", "STATUS / SELISIH"]
      : ["METRIC", "CURRENT", "IDEAL TARGET", "STATUS / GAP"];
    headers.forEach((h, i) => ctx.fillText(h, cols[i], y + 68));

    ctx.strokeStyle = "#e2efed";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD + 26, y + 78);
    ctx.lineTo(W - PAD - 26, y + 78);
    ctx.stroke();

    p.compareRows.forEach((row, idx) => {
      const ry = y + 108 + idx * 32;
      ctx.fillStyle = "#0f2625";
      ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(row[0], cols[0], ry);
      ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(row[1], cols[1], ry);
      ctx.fillText(row[2], cols[2], ry);
      ctx.fillStyle = "#128c70";
      ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(row[3], cols[3], ry);
    });

    y += tblH + 18;

    // 9. DISCLAIMER & FOOTER
    ctx.fillStyle = "#5d7472";
    ctx.font = '500 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
    drawWrapped(ctx, p.disclaimer, PAD + 6, y + 16, CONTENT_W - 12, 20);

    return canvas;
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  function getFilename(ext) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `HealthTrack-Report-${yyyy}-${mm}-${dd}.${ext}`;
  }

  function downloadImage(payload, format) {
    const canvas = renderReportCanvas(payload);
    const isJpg = format === "jpg" || format === "jpeg";
    const mime = isJpg ? "image/jpeg" : "image/png";
    const ext = isJpg ? "jpg" : "png";
    canvas.toBlob(
      (blob) => {
        if (blob) triggerBlobDownload(blob, getFilename(ext));
      },
      mime,
      isJpg ? 0.94 : undefined
    );
  }

  // Zero-dependency pure-JS PDF 1.4 builder embedding JPEG stream directly (works on mobile & offline!)
  function buildPdfFromJpeg(jpegBytes, imgW, imgH) {
    const pageW = 595.28; // A4 width in pt
    const margin = 20;
    const drawW = pageW - margin * 2;
    const drawH = (imgH / imgW) * drawW;
    const pageH = Math.max(841.89, drawH + margin * 2); // Single crisp scrollable page fitting entire report
    const drawY = pageH - margin - drawH;

    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let byteLen = 0;

    function pushStr(s) {
      const b = enc.encode(s);
      chunks.push(b);
      byteLen += b.length;
    }

    function pushBytes(b) {
      chunks.push(b);
      byteLen += b.length;
    }

    function startObj(id) {
      offsets[id] = byteLen;
      pushStr(`${id} 0 obj\n`);
    }

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

    // 1: Catalog
    startObj(1);
    pushStr("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // 2: Pages
    startObj(2);
    pushStr("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

    // 3: Page
    startObj(3);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] ` +
        `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // 4: Image XObject (JPEG)
    startObj(4);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr("\nendstream\nendobj\n");

    // 5: Page Content Stream
    const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
    startObj(5);
    pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    // XRef Table
    const xrefOffset = byteLen;
    pushStr("xref\n0 6\n0000000000 65535 f \n");
    for (let i = 1; i <= 5; i++) {
      pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    }

    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    return new Blob(chunks, { type: "application/pdf" });
  }

  function downloadPDF(payload) {
    const canvas = renderReportCanvas(payload);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.93);
    const base64 = dataUrl.split(",")[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const pdfBlob = buildPdfFromJpeg(bytes, canvas.width, canvas.height);
    triggerBlobDownload(pdfBlob, getFilename("pdf"));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function downloadWord(p) {
    const isId = p.lang === "id";
    const breakdownRows = p.breakdown
      .map(
        (b) =>
          `<tr><td style="padding:7px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(b.label)}</strong></td>` +
          `<td style="padding:7px 10px;border:1px solid #d5e6e3;">${b.score}%</td></tr>`
      )
      .join("");

    const actionItems = p.actions
      .map((a) => `<li style="margin-bottom:5px;">${escapeHtml(a)}</li>`)
      .join("");

    const compareRows = p.compareRows
      .map(
        (r) =>
          `<tr>` +
          `<td style="padding:7px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(r[0])}</strong></td>` +
          `<td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(r[1])}</td>` +
          `<td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(r[2])}</td>` +
          `<td style="padding:7px 10px;border:1px solid #d5e6e3;color:#0e8a6d;font-weight:bold;">${escapeHtml(r[3])}</td>` +
          `</tr>`
      )
      .join("");

    const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>HealthTrack Report</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; color: #0f2625; font-size: 11pt; line-height: 1.45; }
  .banner { background: #129b7b; color: #ffffff; padding: 16px 20px; border-radius: 8px; }
  h1 { margin: 0 0 4px; font-size: 20pt; }
  h2 { color: #0e8a6d; font-size: 13pt; margin: 16px 0 8px; border-bottom: 1px solid #d5e6e3; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  th { background: #e8f6f3; color: #0f2625; text-align: left; padding: 8px 10px; border: 1px solid #d5e6e3; }
  .box { background: #f4faf9; border-left: 4px solid ${p.accent}; padding: 10px 14px; margin: 10px 0; }
  .disclaimer { font-size: 9pt; color: #526b69; margin-top: 14px; padding-top: 8px; border-top: 1px solid #d5e6e3; }
</style>
</head>
<body>
  <div class="banner">
    <h1>HealthTrack — ${isId ? "Laporan Analisis Kesehatan Mandiri" : "Self-Reported Wellness Report"}</h1>
    <div>${escapeHtml(p.dateLabel)} &nbsp;|&nbsp; ${escapeHtml(p.modeLabel)}</div>
  </div>

  <div class="box">
    <strong>${escapeHtml(p.statusTitle)} — Health Score: ${p.totalScore}% (${escapeHtml(p.levelLabel)})</strong><br/>
    ${escapeHtml(p.statusSummary)}
  </div>

  <h2>${isId ? "Ringkasan Metrik Utama" : "Core Health Metrics"}</h2>
  <table>
    <tr>
      <th>${isId ? "BMI" : "BMI"}</th>
      <th>${isId ? "Berat Badan Ideal" : "Ideal Weight"}</th>
      <th>${isId ? "Target Air Personal" : "Personal Water Target"}</th>
      <th>${isId ? "Harian" : "Daily"}</th>
    </tr>
    <tr>
      <td style="padding:8px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(p.bmiText)}</strong><br/>${escapeHtml(p.bmiSub)}</td>
      <td style="padding:8px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(p.idealWeightText)}</strong><br/>${escapeHtml(p.idealWeightSub)}</td>
      <td style="padding:8px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(p.waterTargetText)}</strong><br/>${escapeHtml(p.waterTargetSub)}</td>
      <td style="padding:8px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(p.dailyQuickText)}</strong><br/>${escapeHtml(p.moodText)}</td>
    </tr>
  </table>

  <h2>${isId ? "Rincian Skor per Kategori" : "Score Breakdown"}</h2>
  <table>
    <tr><th>${isId ? "Kategori" : "Category"}</th><th>${isId ? "Skor" : "Score"}</th></tr>
    ${breakdownRows}
  </table>

  <h2>${isId ? "Aksi Prioritas" : "Priority Actions"}</h2>
  <ul>${actionItems}</ul>

  <h2>${isId ? "Kalori, Makronutrisi & Komposisi Tubuh" : "Calories, Macros & Body Composition"}</h2>
  <table>
    <tr>
      <th>BMR</th><th>TDEE</th><th>${isId ? "Target Kalori" : "Goal Calories"}</th>
      <th>Protein</th><th>${isId ? "Karbohidrat" : "Carbs"}</th><th>${isId ? "Lemak" : "Fat"}</th>
    </tr>
    <tr>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(p.bmrText)}</td>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(p.tdeeText)}</td>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;"><strong>${escapeHtml(p.targetCalText)}</strong></td>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(p.proteinText)}</td>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(p.carbsText)}</td>
      <td style="padding:7px 10px;border:1px solid #d5e6e3;">${escapeHtml(p.fatText)}</td>
    </tr>
  </table>
  <p>
    <strong>WHtR:</strong> ${escapeHtml(p.whtrText)} &nbsp;|&nbsp;
    <strong>${isId ? "Lemak Tubuh (US Navy)" : "Body Fat (US Navy)"}:</strong> ${escapeHtml(p.bodyFatText)} &nbsp;|&nbsp;
    <strong>${isId ? "Zona Detak Jantung" : "HR Zones"}:</strong> ${escapeHtml(p.hrZoneText)}
  </p>

  <h2>${isId ? "Perbandingan Saat Ini vs Target Ideal" : "Current vs Ideal Target"}</h2>
  <table>
    <tr>
      <th>${isId ? "Metrik" : "Metric"}</th>
      <th>${isId ? "Saat Ini" : "Current"}</th>
      <th>${isId ? "Target Ideal" : "Ideal Target"}</th>
      <th>${isId ? "Status / Selisih" : "Status / Gap"}</th>
    </tr>
    ${compareRows}
  </table>

  <p class="disclaimer">${escapeHtml(p.disclaimer)}</p>
</body>
</html>`;

    const blob = new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" });
    triggerBlobDownload(blob, getFilename("doc"));
  }

  global.HealthTrackExport = {
    downloadImage,
    downloadPDF,
    downloadWord
  };
})(window);
