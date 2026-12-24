(function (global) {
  "use strict";

  let barAnimFrame = null;
  let radarAnimFrame = null;
  let lastBarCanvas = null;
  let lastBarItems = [];
  let lastRadarCanvas = null;
  let lastRadarAxes = [];
  let barRects = [];
  let hoveredBarIndex = -1;
  let resizeTimer = null;

  const BAR_GRADIENTS = {
    "#4a90e2": ["#38bdf8", "#2563eb"],
    "#2bb694": ["#34d399", "#0d9488"],
    "#7b8cff": ["#a78bfa", "#4f46e5"]
  };

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      text: isDark ? "#eef7f6" : "#0f2625",
      muted: isDark ? "#94b2af" : "#516b69",
      grid: isDark ? "rgba(238, 247, 246, 0.09)" : "rgba(15, 38, 37, 0.08)",
      targetLine: isDark ? "rgba(52, 211, 153, 0.45)" : "rgba(24, 184, 146, 0.48)",
      trackBg: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(15, 38, 37, 0.045)",
      trackBorder: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 38, 37, 0.07)",
      badgeBg: isDark ? "rgba(19, 34, 43, 0.92)" : "rgba(255, 255, 255, 0.95)",
      badgeBorder: isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 38, 37, 0.1)",
      radarFillTop: isDark ? "rgba(52, 211, 153, 0.36)" : "rgba(24, 184, 146, 0.28)",
      radarFillBot: isDark ? "rgba(59, 130, 246, 0.22)" : "rgba(59, 130, 246, 0.16)",
      radarStroke: "#18b892",
      vertexBg: isDark ? "#0f1b22" : "#ffffff",
      tooltipBg: isDark ? "rgba(11, 21, 28, 0.96)" : "rgba(15, 38, 37, 0.94)",
      tooltipBorder: isDark ? "rgba(52, 211, 153, 0.35)" : "rgba(255, 255, 255, 0.18)",
      tooltipText: "#ffffff"
    };
  }

  // Pixel-perfect 1:1 HiDPI canvas sizing based on actual CSS layout width (no stretching/blur)
  function setupCrispCanvas(canvas, aspectHeight) {
    const parent = canvas.parentElement;
    const measuredW = Math.round(canvas.getBoundingClientRect().width || (parent ? parent.clientWidth - 48 : 640));
    const W = Math.max(280, measuredW);
    const H = aspectHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    return { ctx, W, H };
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
    const { ctx, W, H } = setupCrispCanvas(canvas, 330);
    const theme = getThemeColors();
    const isCompact = W < 420;

    ctx.clearRect(0, 0, W, H);

    const pad = { top: 44, right: isCompact ? 14 : 24, bottom: 72, left: isCompact ? 46 : 54 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const baseY = H - pad.bottom;

    // Horizontal dashed gridlines (0%, 25%, 50%, 75%, 100%)
    ctx.font = '600 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "right";
    [0, 0.25, 0.5, 0.75, 1].forEach((ratio) => {
      const y = Math.round(baseY - chartH * ratio) + 0.5;
      ctx.save();
      ctx.beginPath();
      if (ratio === 1) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = theme.targetLine;
        ctx.lineWidth = 1.4;
      } else if (ratio === 0) {
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1.2;
      } else {
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1;
      }
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = ratio === 1 ? theme.radarStroke : theme.muted;
      ctx.fillText(`${Math.round(ratio * 100)}%`, pad.left - 10, y + 4);
    });

    const count = items.length || 1;
    const slotW = chartW / count;
    const barW = Math.min(isCompact ? 62 : 94, Math.max(44, slotW * 0.48));
    const barRadius = Math.min(18, barW / 2.6);

    barRects = [];

    items.forEach((item, idx) => {
      const rawPct = item.target > 0 ? (item.value / item.target) * 100 : 0;
      const clampedRatio = Math.min(rawPct / 100, 1) * progress;
      const barH = clampedRatio > 0 ? Math.max(12, chartH * clampedRatio) : 0;
      const x = Math.round(pad.left + idx * slotW + (slotW - barW) / 2);
      const y = baseY - barH;
      const isHovered = idx === hoveredBarIndex;
      const pair = BAR_GRADIENTS[item.color] || [item.color, item.color];

      barRects.push({ x, y: pad.top, w: barW, h: chartH, item, rawPct, barTop: y });

      // Glass pill track behind each bar
      ctx.save();
      ctx.fillStyle = theme.trackBg;
      ctx.strokeStyle = theme.trackBorder;
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, x, pad.top, barW, chartH, barRadius);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Volumetric 3D gradient bar with soft colored glow
      if (barH > 0) {
        ctx.save();
        const grad = ctx.createLinearGradient(x, y, x, baseY);
        grad.addColorStop(0, pair[0]);
        grad.addColorStop(1, pair[1]);

        ctx.shadowColor = isHovered ? pair[0] : `${pair[1]}55`;
        ctx.shadowBlur = isHovered ? 22 : 14;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, y, barW, barH, barRadius);
        ctx.fill();
        ctx.restore();

        // Top glass specular sheen inside bar
        ctx.save();
        drawRoundedRect(ctx, x, y, barW, barH, barRadius);
        ctx.clip();
        const sheen = ctx.createLinearGradient(x, y, x + barW, y + Math.min(barH, 56));
        sheen.addColorStop(0, "rgba(255, 255, 255, 0.42)");
        sheen.addColorStop(0.45, "rgba(255, 255, 255, 0.08)");
        sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = sheen;
        ctx.fillRect(x, y, barW, Math.min(barH, 56));

        // Crisp 1px specular rim
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1.2;
        drawRoundedRect(ctx, x + 0.6, y + 0.6, barW - 1.2, barH - 1.2, barRadius - 0.5);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp percentage pill badge above the bar
      const pctText = `${Math.round(rawPct)}%`;
      ctx.font = '700 12px "Space Grotesk", system-ui, sans-serif';
      const pillW = Math.max(46, ctx.measureText(pctText).width + 18);
      const pillH = 24;
      const pillX = Math.round(x + barW / 2 - pillW / 2);
      const pillY = Math.round(Math.max(8, (barH > 0 ? y : baseY) - pillH - 8));

      ctx.save();
      ctx.fillStyle = rawPct >= 100 ? pair[0] : theme.badgeBg;
      ctx.strokeStyle = rawPct >= 100 ? "transparent" : theme.badgeBorder;
      ctx.lineWidth = 1;
      ctx.shadowColor = "rgba(0, 0, 0, 0.08)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 12);
      ctx.fill();
      if (rawPct < 100) ctx.stroke();
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = rawPct >= 100 ? "#ffffff" : theme.text;
      ctx.fillText(pctText, x + barW / 2, pillY + 16);

      // X-axis label, current value & target
      ctx.fillStyle = theme.text;
      ctx.font = '700 13px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(item.label, x + barW / 2, baseY + 24);

      ctx.fillStyle = pair[1];
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.displayValue, x + barW / 2, baseY + 42);

      ctx.fillStyle = theme.muted;
      ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.targetLabel, x + barW / 2, baseY + 58);
    });

    // Crisp floating hover tooltip
    if (hoveredBarIndex >= 0 && barRects[hoveredBarIndex]) {
      const r = barRects[hoveredBarIndex];
      const line1 = `${r.item.label} · ${Math.round(r.rawPct)}%`;
      const line2 = `${r.item.displayValue} / ${r.item.targetLabel.replace(/^Target\s+/i, "")}`;
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      const w1 = ctx.measureText(line1).width;
      ctx.font = '500 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
      const w2 = ctx.measureText(line2).width;
      const tw = Math.max(w1, w2) + 28;
      const th = 50;
      let tx = Math.round(r.x + r.w / 2 - tw / 2);
      tx = Math.max(8, Math.min(W - tw - 8, tx));
      const ty = Math.round(Math.max(8, Math.min(r.barTop - th - 36, baseY - th - 12)));

      ctx.save();
      ctx.fillStyle = theme.tooltipBg;
      ctx.strokeStyle = theme.tooltipBorder;
      ctx.lineWidth = 1;
      ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      drawRoundedRect(ctx, tx, ty, tw, th, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = theme.tooltipText;
      ctx.font = '700 12px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(line1, tx + tw / 2, ty + 20);
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(line2, tx + tw / 2, ty + 37);
    }

    ctx.textAlign = "start";
  }

  function drawBarChart(canvas, items, animate = true) {
    if (!canvas) return;
    lastBarCanvas = canvas;
    lastBarItems = items;
    if (barAnimFrame) cancelAnimationFrame(barAnimFrame);

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || prefersReduced) {
      renderBarFrame(canvas, items, 1);
      return;
    }

    const duration = 520;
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
      const mx = e.clientX - rect.left;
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
    const { ctx, W, H } = setupCrispCanvas(canvas, 330);
    const theme = getThemeColors();

    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2 + 4;
    const maxR = Math.min(W, H) * 0.34;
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
      ctx.lineWidth = level === 1 ? 1.3 : 1;
      ctx.stroke();
    });

    // Spokes & crisp labels
    ctx.font = '600 12px "Space Grotesk", system-ui, sans-serif';
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * angleStep;
      const x = cx + Math.cos(a) * maxR;
      const y = cy + Math.sin(a) * maxR;

      ctx.strokeStyle = theme.grid;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();

      const lx = cx + Math.cos(a) * (maxR + 22);
      const ly = cy + Math.sin(a) * (maxR + 20);
      ctx.fillStyle = theme.text;
      ctx.textAlign = Math.abs(Math.cos(a)) < 0.2 ? "center" : Math.cos(a) > 0 ? "left" : "right";
      ctx.fillText(axes[i].label, lx, ly + 4);
    }

    // Gradient data polygon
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
    const fillGrad = ctx.createLinearGradient(cx, cy - maxR, cx, cy + maxR);
    fillGrad.addColorStop(0, theme.radarFillTop);
    fillGrad.addColorStop(1, theme.radarFillBot);
    ctx.fillStyle = fillGrad;
    ctx.fill();

    ctx.save();
    ctx.shadowColor = "rgba(24, 184, 146, 0.45)";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = theme.radarStroke;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Glowing vertices
    pts.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = theme.radarStroke;
      ctx.fill();
      ctx.strokeStyle = theme.vertexBg;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.textAlign = "start";
  }

  function drawRadarChart(canvas, axes, animate = true) {
    if (!canvas) return;
    lastRadarCanvas = canvas;
    lastRadarAxes = axes;
    if (radarAnimFrame) cancelAnimationFrame(radarAnimFrame);

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || prefersReduced) {
      renderRadarFrame(canvas, axes, 1);
      return;
    }

    const duration = 500;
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

  // Re-render crisply on window resize so canvas never stretches
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (lastBarCanvas && lastBarItems.length) {
        renderBarFrame(lastBarCanvas, lastBarItems, 1);
      }
      if (lastRadarCanvas && lastRadarAxes.length) {
        renderRadarFrame(lastRadarCanvas, lastRadarAxes, 1);
      }
    }, 120);
  });

  global.HealthTrackCharts = {
    drawBarChart,
    bindBarHover,
    drawRadarChart
  };
})(window);
