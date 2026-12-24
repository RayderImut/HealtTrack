(function (global) {
  "use strict";

  let barAnimFrame = null;
  let radarAnimFrame = null;
  let lastBarItems = [];
  let barRects = [];
  let hoveredBarIndex = -1;

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      bg: isDark ? "#121d20" : "#ffffff",
      text: isDark ? "#eaf4f2" : "#16312f",
      muted: isDark ? "#9ab3b0" : "#5e706d",
      grid: isDark ? "rgba(234, 244, 242, 0.08)" : "rgba(22, 49, 47, 0.07)",
      axis: isDark ? "rgba(234, 244, 242, 0.16)" : "rgba(22, 49, 47, 0.14)",
      radarFill: isDark ? "rgba(63, 191, 159, 0.28)" : "rgba(63, 191, 159, 0.22)",
      radarStroke: "#3fbf9f",
      tooltipBg: isDark ? "#1d2f33" : "#16312f",
      tooltipText: "#ffffff"
    };
  }

  function setupHiDPI(canvas, logicalWidth, logicalHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (h <= 0 || w <= 0) return;
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function renderBarFrame(canvas, items, progress) {
    const W = 680;
    const H = 320;
    const ctx = setupHiDPI(canvas, W, H);
    const theme = getThemeColors();

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    const pad = { top: 40, right: 24, bottom: 64, left: 56 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const baseY = H - pad.bottom;

    // Grid lines (25%, 50%, 75%, 100%)
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "right";
    [0.25, 0.5, 0.75, 1].forEach((ratio) => {
      const y = baseY - chartH * ratio;
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = theme.muted;
      ctx.fillText(`${Math.round(ratio * 100)}%`, pad.left - 10, y + 4);
    });

    // Axes
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, baseY);
    ctx.lineTo(W - pad.right, baseY);
    ctx.stroke();

    const count = items.length || 1;
    const slotW = chartW / count;
    const barW = Math.min(96, slotW * 0.54);

    barRects = [];

    items.forEach((item, idx) => {
      const rawPct = item.target > 0 ? (item.value / item.target) * 100 : 0;
      const clampedRatio = Math.min(rawPct / 100, 1) * progress;
      const barH = Math.max(clampedRatio > 0 ? 6 : 0, chartH * clampedRatio);
      const x = pad.left + idx * slotW + (slotW - barW) / 2;
      const y = baseY - barH;
      const isHovered = idx === hoveredBarIndex;

      barRects.push({ x, y: pad.top, w: barW, h: chartH, item, rawPct, barTop: y });

      // Soft track background
      ctx.fillStyle = theme.grid;
      drawRoundedRect(ctx, x, pad.top, barW, chartH, 14);
      ctx.fill();

      // Bar fill
      if (barH > 0) {
        ctx.fillStyle = item.color;
        ctx.globalAlpha = isHovered ? 1 : 0.9;
        drawRoundedRect(ctx, x, y, barW, barH, 14);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Value text above bar
      ctx.textAlign = "center";
      ctx.fillStyle = theme.text;
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      const valText = item.displayValue;
      ctx.fillText(valText, x + barW / 2, Math.max(pad.top - 12, y - 10));

      // >100% badge
      if (rawPct > 100 && progress > 0.85) {
        const badgeText = `${Math.round(rawPct)}%`;
        const bw = 48;
        const bh = 20;
        const bx = x + barW / 2 - bw / 2;
        const by = y + 8;
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        drawRoundedRect(ctx, bx, by, bw, bh, 10);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 11px Inter, system-ui, sans-serif";
        ctx.fillText(badgeText, x + barW / 2, by + 14);
      }

      // X-axis label
      ctx.fillStyle = theme.text;
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText(item.label, x + barW / 2, baseY + 24);

      ctx.fillStyle = theme.muted;
      ctx.font = "500 11.5px Inter, system-ui, sans-serif";
      ctx.fillText(item.targetLabel, x + barW / 2, baseY + 44);
    });

    // Hover tooltip
    if (hoveredBarIndex >= 0 && barRects[hoveredBarIndex]) {
      const r = barRects[hoveredBarIndex];
      const line1 = `${r.item.label}: ${r.item.displayValue}`;
      const line2 = `${r.item.targetLabel} (${Math.round(r.rawPct)}%)`;
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      const tw = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 24;
      const th = 46;
      let tx = r.x + r.w / 2 - tw / 2;
      tx = Math.max(10, Math.min(W - tw - 10, tx));
      const ty = Math.max(8, r.barTop - th - 14);

      ctx.fillStyle = theme.tooltipBg;
      drawRoundedRect(ctx, tx, ty, tw, th, 10);
      ctx.fill();

      ctx.fillStyle = theme.tooltipText;
      ctx.textAlign = "center";
      ctx.fillText(line1, tx + tw / 2, ty + 18);
      ctx.font = "500 11px Inter, system-ui, sans-serif";
      ctx.fillText(line2, tx + tw / 2, ty + 35);
    }

    ctx.textAlign = "start";
  }

  function drawBarChart(canvas, items, animate = true) {
    if (!canvas) return;
    lastBarItems = items;
    if (barAnimFrame) cancelAnimationFrame(barAnimFrame);

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || prefersReduced) {
      renderBarFrame(canvas, items, 1);
      return;
    }

    const duration = 420;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      renderBarFrame(canvas, items, eased);
      if (t < 1) {
        barAnimFrame = requestAnimationFrame(tick);
      }
    }
    barAnimFrame = requestAnimationFrame(tick);
  }

  function bindBarHover(canvas) {
    if (!canvas || canvas.dataset.hoverBound) return;
    canvas.dataset.hoverBound = "true";

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = 680 / rect.width;
      const mx = (e.clientX - rect.left) * scaleX;
      let found = -1;
      for (let i = 0; i < barRects.length; i++) {
        const b = barRects[i];
        if (mx >= b.x - 10 && mx <= b.x + b.w + 10) {
          found = i;
          break;
        }
      }
      if (found !== hoveredBarIndex) {
        hoveredBarIndex = found;
        canvas.style.cursor = found >= 0 ? "pointer" : "default";
        renderBarFrame(canvas, lastBarItems, 1);
      }
    });

    canvas.addEventListener("mouseleave", () => {
      if (hoveredBarIndex !== -1) {
        hoveredBarIndex = -1;
        canvas.style.cursor = "default";
        renderBarFrame(canvas, lastBarItems, 1);
      }
    });
  }

  function renderRadarFrame(canvas, axes, progress) {
    const W = 420;
    const H = 320;
    const ctx = setupHiDPI(canvas, W, H);
    const theme = getThemeColors();

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2 + 4;
    const maxR = 104;
    const n = axes.length;
    if (n < 3) return;

    const angleStep = (Math.PI * 2) / n;
    const startAngle = -Math.PI / 2;

    // Concentric rings
    [0.25, 0.5, 0.75, 1].forEach((level) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * angleStep;
        const x = cx + Math.cos(a) * maxR * level;
        const y = cy + Math.sin(a) * maxR * level;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Spokes & labels
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * angleStep;
      const x = cx + Math.cos(a) * maxR;
      const y = cy + Math.sin(a) * maxR;

      ctx.strokeStyle = theme.grid;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();

      const lx = cx + Math.cos(a) * (maxR + 24);
      const ly = cy + Math.sin(a) * (maxR + 20);
      ctx.fillStyle = theme.text;
      ctx.textAlign = Math.abs(Math.cos(a)) < 0.2 ? "center" : Math.cos(a) > 0 ? "left" : "right";
      ctx.fillText(axes[i].label, lx, ly + 4);
    }

    // Data polygon
    ctx.beginPath();
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * angleStep;
      const r = (Math.max(0, Math.min(100, axes[i].score)) / 100) * maxR * progress;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      pts.push({ x, y });
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = theme.radarFill;
    ctx.fill();
    ctx.strokeStyle = theme.radarStroke;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Vertices
    pts.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = theme.radarStroke;
      ctx.fill();
      ctx.strokeStyle = theme.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.textAlign = "start";
  }

  function drawRadarChart(canvas, axes, animate = true) {
    if (!canvas) return;
    if (radarAnimFrame) cancelAnimationFrame(radarAnimFrame);

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || prefersReduced) {
      renderRadarFrame(canvas, axes, 1);
      return;
    }

    const duration = 420;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      renderRadarFrame(canvas, axes, eased);
      if (t < 1) {
        radarAnimFrame = requestAnimationFrame(tick);
      }
    }
    radarAnimFrame = requestAnimationFrame(tick);
  }

  global.HealthTrackCharts = {
    drawBarChart,
    bindBarHover,
    drawRadarChart
  };
})(window);
