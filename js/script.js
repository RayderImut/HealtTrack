(function (global) {
  "use strict";

  const { I18N, ARTICLES } = global.HealthTrackData;
  const Engine = global.HealthTrackEngine;
  const Charts = global.HealthTrackCharts;

  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 56; // 351.86

  const appState = {
    lang: "id",
    unit: "metric", // 'metric' | 'imperial'
    mode: "quick", // 'quick' | 'deep'
    bmiStandard: "asia", // 'asia' | 'who'
    articleFilter: "all",
    articlesExpanded: false,
    hasResult: false,
    lastInput: null, // always stored in metric
    lastResult: null
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function t(path) {
    const parts = path.split(".");
    let cur = I18N[appState.lang];
    for (const p of parts) {
      if (cur == null) return path;
      cur = cur[p];
    }
    return cur ?? path;
  }

  function formatWeight(kg) {
    if (!Number.isFinite(kg)) return "—";
    if (appState.unit === "imperial") {
      return `${Engine.round(Engine.convert.kgToLb(kg), 1)} lb`;
    }
    return `${Engine.round(kg, 1)} kg`;
  }

  function formatWater(ml) {
    if (!Number.isFinite(ml)) return "—";
    if (appState.unit === "imperial") {
      return `${Math.round(Engine.convert.mlToFloz(ml))} fl oz`;
    }
    return `${Math.round(ml)} ml`;
  }

  function formatHours(h) {
    return appState.lang === "id" ? `${Engine.round(h, 1)} jam` : `${Engine.round(h, 1)}h`;
  }

  function formatNumberLocale(n) {
    return Math.round(n).toLocaleString(appState.lang === "id" ? "id-ID" : "en-US");
  }

  function applyTranslations() {
    document.documentElement.lang = appState.lang;
    document.title = t("meta.title");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    updateUnitLabels();
    renderBedtimes();
    renderStressQuiz();
    renderArticleLibrary();
    syncTopicSidebarTooltips();

    if (appState.hasResult && appState.lastInput) {
      recalculateAndRender(false);
    } else {
      renderEmptyState();
    }
  }

  function updateUnitLabels() {
    const isImp = appState.unit === "imperial";
    $("weightLabel").textContent = isImp ? t("tracker.weightImperial") : t("tracker.weightMetric");
    $("heightLabel").textContent = t("tracker.heightMetric");
    $("waterLabel").textContent = isImp ? t("tracker.waterImperial") : t("tracker.waterMetric");
    $("waistLabel").textContent = isImp ? t("tracker.waistImperial") : t("tracker.waistMetric");
    $("neckLabel").textContent = isImp ? t("tracker.neckImperial") : t("tracker.neckMetric");
    $("hipLabel").textContent = isImp ? t("tracker.hipImperial") : t("tracker.hipMetric");

    $("heightMetricGroup").classList.toggle("is-hidden", isImp);
    $("heightImperialGroup").classList.toggle("is-hidden", !isImp);

    $("weight").placeholder = isImp ? "150" : "68";
    $("water").placeholder = isImp ? "68" : "2000";
    $("water").step = isImp ? "2" : "50";
    $("waist").placeholder = isImp ? "31.5" : "80";
    $("neck").placeholder = isImp ? "14.5" : "37";
    $("hip").placeholder = isImp ? "37.5" : "95";
  }

  function convertFormFields(fromUnit, toUnit) {
    if (fromUnit === toUnit) return;

    const wVal = parseFloat($("weight").value);
    if (Number.isFinite(wVal) && wVal > 0) {
      $("weight").value = toUnit === "imperial"
        ? Engine.round(Engine.convert.kgToLb(wVal), 1)
        : Engine.round(Engine.convert.lbToKg(wVal), 1);
    }

    if (toUnit === "imperial") {
      const hCm = parseFloat($("height").value);
      if (Number.isFinite(hCm) && hCm > 0) {
        const { ft, inches } = Engine.convert.cmToFtIn(hCm);
        $("heightFt").value = ft;
        $("heightIn").value = inches;
      }
    } else {
      const ft = parseFloat($("heightFt").value);
      const inches = parseFloat($("heightIn").value) || 0;
      if (Number.isFinite(ft) && ft > 0) {
        $("height").value = Engine.round(Engine.convert.ftInToCm(ft, inches), 1);
      }
    }

    const waterVal = parseFloat($("water").value);
    if (Number.isFinite(waterVal) && waterVal >= 0) {
      $("water").value = toUnit === "imperial"
        ? Math.round(Engine.convert.mlToFloz(waterVal))
        : Math.round(Engine.convert.flozToMl(waterVal));
    }

    ["waist", "neck", "hip"].forEach((id) => {
      const v = parseFloat($(id).value);
      if (Number.isFinite(v) && v > 0) {
        $(id).value = toUnit === "imperial"
          ? Engine.round(Engine.convert.cmToIn(v), 1)
          : Engine.round(Engine.convert.inToCm(v), 1);
      }
    });
  }

  function clearErrors() {
    document.querySelectorAll(".field__error").forEach((el) => (el.textContent = ""));
    document.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    $("formBannerError").classList.add("is-hidden");
    $("formBannerError").textContent = "";
  }

  function setFieldError(inputId, errId, msg) {
    const inp = $(inputId);
    if (inp) inp.classList.add("is-invalid");
    const err = $(errId);
    if (err) err.textContent = msg;
  }

  function readAndValidateForm() {
    clearErrors();
    let valid = true;
    const isImp = appState.unit === "imperial";

    // Weight -> kg
    const rawWeight = parseFloat($("weight").value);
    const weightKg = isImp ? Engine.convert.lbToKg(rawWeight) : rawWeight;
    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
      setFieldError("weight", "err-weight", t("tracker.validationWeight"));
      valid = false;
    }

    // Height -> cm
    let heightCm;
    if (isImp) {
      const ft = parseFloat($("heightFt").value);
      const inches = parseFloat($("heightIn").value) || 0;
      heightCm = Engine.convert.ftInToCm(ft, inches);
      if (!Number.isFinite(ft) || heightCm < 80 || heightCm > 250) {
        setFieldError("heightFt", "err-heightImp", t("tracker.validationHeight"));
        valid = false;
      }
    } else {
      heightCm = parseFloat($("height").value);
      if (!Number.isFinite(heightCm) || heightCm < 80 || heightCm > 250) {
        setFieldError("height", "err-height", t("tracker.validationHeight"));
        valid = false;
      }
    }

    // Water -> ml
    const rawWater = parseFloat($("water").value);
    const waterMl = isImp ? Engine.convert.flozToMl(rawWater) : rawWater;
    if (!Number.isFinite(waterMl) || waterMl < 0 || waterMl > 10000) {
      setFieldError("water", "err-water", t("tracker.validationWater"));
      valid = false;
    }

    // Sleep
    const sleepHours = parseFloat($("sleep").value);
    if (!Number.isFinite(sleepHours) || sleepHours < 0 || sleepHours > 24) {
      setFieldError("sleep", "err-sleep", t("tracker.validationSleep"));
      valid = false;
    }

    // Steps
    const steps = parseInt($("steps").value, 10);
    if (!Number.isFinite(steps) || steps < 0 || steps > 100000) {
      setFieldError("steps", "err-steps", t("tracker.validationSteps"));
      valid = false;
    }

    // Mood
    const mood = $("mood").value;
    if (!mood) {
      setFieldError("mood", "err-mood", t("tracker.validationMood"));
      valid = false;
    }

    // Age
    const age = parseInt($("age").value, 10);
    if (!Number.isFinite(age) || age < 10 || age > 100) {
      setFieldError("age", "err-age", t("tracker.validationAge"));
      valid = false;
    }

    if (!valid) {
      $("formBannerError").textContent = t("tracker.validationMissing");
      $("formBannerError").classList.remove("is-hidden");
      return null;
    }

    const toCm = (id) => {
      const v = parseFloat($(id).value);
      if (!Number.isFinite(v) || v <= 0) return null;
      return isImp ? Engine.convert.inToCm(v) : v;
    };

    const deep = {
      waistCm: toCm("waist"),
      neckCm: toCm("neck"),
      hipCm: toCm("hip"),
      rhr: parseInt($("rhr").value, 10) || null,
      exerciseMin: parseInt($("exerciseMin").value, 10) || 0,
      veggies: parseInt($("veggies").value, 10) || 0,
      sleepQuality: $("sleepQuality").value,
      smoking: $("smoking").value
    };

    return {
      weightKg,
      heightCm,
      waterMl,
      sleepHours,
      steps,
      mood,
      age,
      gender: $("gender").value,
      activity: $("activity").value,
      goal: $("goal").value,
      bmiStandard: appState.bmiStandard,
      deepMode: appState.mode === "deep",
      deep
    };
  }

  function renderEmptyState() {
    document.documentElement.style.setProperty("--status-accent", "#2bb694");
    $("scoreGaugeRing").style.strokeDashoffset = GAUGE_CIRCUMFERENCE;
    $("healthScore").textContent = "—";
    $("healthLevel").textContent = t("result.scoreLabel");
    $("bmiValue").textContent = "—";
    $("bmiCategory").textContent = "—";
    $("idealWeightValue").textContent = "—";
    $("idealWeightNote").textContent = "—";
    $("waterTargetValue").textContent = "—";
    $("waterTargetNote").textContent = "—";

    $("previewBmi").textContent = "—";
    $("previewScore").textContent = "—";
    $("previewWater").textContent = "—";
    $("previewCalories").textContent = "—";

    $("statusTitle").textContent = t("result.waitingTitle");
    $("statusSummary").textContent = t("result.waitingSubtitle");
    $("breakdownContainer").classList.add("is-hidden");
    $("priorityHeading").classList.add("is-hidden");
    $("recommendedArticlesWrap").classList.add("is-hidden");
    $("downloadImgBtn").disabled = true;
    $("downloadDocBtn").disabled = true;
    closeExportMenus();

    const pts = t("result.waitingPoints");
    $("statusPoints").innerHTML = pts.map((p) => `<li>${p}</li>`).join("");

    // Reset metrics section
    $("bmrValue").textContent = "—";
    $("tdeeValue").textContent = "—";
    $("targetCalValue").textContent = "—";
    $("targetCalNote").textContent = "—";
    $("macroProtein").textContent = "—";
    $("macroCarbs").textContent = "—";
    $("macroFat").textContent = "—";
    $("whtrValue").textContent = t("metrics.notProvided");
    $("bodyFatValue").textContent = t("metrics.notProvided");
    $("hrZoneValue").textContent = "—";

    $("simScoreValue").textContent = "—";
    $("simScoreDelta").textContent = "—";

    Charts.drawBarChart(
      $("healthCanvas"),
      [
        { label: t("categories.dimWater"), value: 0, target: 2000, displayValue: formatWater(0), targetLabel: `Target ${formatWater(2000)}`, color: "#4a90e2" },
        { label: t("categories.dimSleep"), value: 0, target: 8, displayValue: formatHours(0), targetLabel: `Target ${formatHours(8)}`, color: "#2bb694" },
        { label: t("categories.dimSteps"), value: 0, target: 10000, displayValue: "0", targetLabel: `Target ${formatNumberLocale(10000)}`, color: "#7b8cff" }
      ],
      false
    );

    Charts.drawRadarChart(
      $("radarCanvas"),
      [
        { label: t("categories.dimBmi"), score: 0 },
        { label: t("categories.dimWater"), score: 0 },
        { label: t("categories.dimSleep"), score: 0 },
        { label: t("categories.dimSteps"), score: 0 },
        { label: t("categories.dimMood"), score: 0 }
      ],
      false
    );
  }

  function buildPriorityActions(input, res) {
    const actions = [];
    const tpl = I18N[appState.lang].summary.actions;

    res.issues.forEach((issue) => {
      if (actions.length >= 3) return;
      if (issue.type === "hydration") {
        const diffMl = Math.max(100, res.waterTargetMl - input.waterMl);
        actions.push(
          tpl.water
            .replace("{diff}", formatWater(diffMl))
            .replace("{target}", formatWater(res.waterTargetMl))
        );
      } else if (issue.type === "sleep") {
        if (input.sleepHours < 7) {
          actions.push(tpl.sleepLow.replace("{diff}", Engine.round(7.5 - input.sleepHours, 1)));
        } else {
          actions.push(tpl.sleepHigh.replace("{val}", Engine.round(input.sleepHours, 1)));
        }
      } else if (issue.type === "activity") {
        const diff = Math.max(500, res.stepsTarget - input.steps);
        actions.push(
          tpl.steps
            .replace("{diff}", formatNumberLocale(diff))
            .replace("{target}", formatNumberLocale(res.stepsTarget))
        );
      } else if (issue.type === "bmi_underweight") {
        actions.push(tpl.bmiUnder);
      } else if (issue.type === "bmi_overweight") {
        actions.push(tpl.bmiOver);
      } else if (issue.type === "mental") {
        actions.push(tpl.mood);
      } else if (issue.type === "lifestyle") {
        actions.push(tpl.lifestyle);
      }
    });

    if (actions.length === 0) {
      actions.push(tpl.maintain);
    }
    return actions;
  }

  function renderRecommendedArticles(res) {
    const wrap = $("recommendedArticlesWrap");
    const list = $("recommendedArticlesList");
    const langArticles = ARTICLES[appState.lang];

    const picked = [];
    const seen = new Set();

    const addFromBucket = (bucketKey, maxPerBucket) => {
      const arr = langArticles[bucketKey] || [];
      let added = 0;
      for (const art of arr) {
        if (!seen.has(art.id) && added < maxPerBucket) {
          seen.add(art.id);
          picked.push(art);
          added++;
        }
      }
    };

    if (res.issues.length > 0) {
      res.issues.slice(0, 3).forEach((issue) => {
        const bucket = issue.type === "lifestyle" ? "activity" : issue.type;
        addFromBucket(bucket, 1);
      });
      if (picked.length < 2 && res.issues[0]) {
        const bucket = res.issues[0].type === "lifestyle" ? "activity" : res.issues[0].type;
        addFromBucket(bucket, 2);
      }
    } else {
      addFromBucket("healthy", 2);
    }

    const topicMap = {
      nutrition: t("library.filterNutrition"),
      hydration: t("library.filterHydration"),
      sleep: t("library.filterSleep"),
      activity: t("library.filterActivity"),
      mental: t("library.filterMental")
    };

    list.innerHTML = picked
      .map(
        (art) => `
      <a class="ext-article-card tilt-3d" data-tilt-max="4" href="${art.url}" target="_blank" rel="noopener noreferrer">
        <div>
          <div class="ext-article-card__meta">
            <span class="topic-badge">${topicMap[art.topic] || art.topic}</span>
            <span class="source-label">${art.source}</span>
          </div>
          <strong>${art.title}</strong>
          <p>${art.summary}</p>
        </div>
        <span class="ext-article-card__cta">${t("result.openArticle")}</span>
      </a>`
      )
      .join("");

    wrap.classList.remove("is-hidden");
    if (global.HealthTrackMotion) global.HealthTrackMotion.refreshTilt();
  }

  function renderResult(input, res, animateCharts = true) {
    appState.hasResult = true;
    appState.lastInput = input;
    appState.lastResult = res;

    document.documentElement.style.setProperty("--status-accent", res.accent);
    if (global.HealthTrack3D) {
      global.HealthTrack3D.setAccent(res.accent);
      if (animateCharts) global.HealthTrack3D.pulse();
    }

    // SVG Gauge
    const offset = GAUGE_CIRCUMFERENCE * (1 - res.totalScore / 100);
    $("scoreGaugeRing").style.strokeDashoffset = offset;
    $("healthScore").textContent = `${res.totalScore}%`;
    $("healthLevel").textContent = t(`categories.${res.levelKey}`);

    // Core metrics
    const bmiCatText = t(`categories.${res.bmiKey}`);
    $("bmiValue").textContent = res.bmi.toFixed(1);
    $("bmiCategory").textContent = `${bmiCatText} (${input.bmiStandard === "asia" ? "Asia" : "WHO"})`;

    const idealRange = `${formatWeight(res.idealWeight.minKg)} – ${formatWeight(res.idealWeight.maxKg)}`;
    $("idealWeightValue").textContent = idealRange;

    let weightDiffText = t("metrics.onTarget");
    if (input.weightKg < res.idealWeight.minKg) {
      weightDiffText = `+${formatWeight(res.idealWeight.minKg - input.weightKg)}`;
    } else if (input.weightKg > res.idealWeight.maxKg) {
      weightDiffText = `-${formatWeight(input.weightKg - res.idealWeight.maxKg)}`;
    }
    $("idealWeightNote").textContent = weightDiffText;

    $("waterTargetValue").textContent = formatWater(res.waterTargetMl);
    const waterPct = Math.round((input.waterMl / res.waterTargetMl) * 100);
    $("waterTargetNote").textContent = `${formatWater(input.waterMl)} (${waterPct}%)`;

    // Hero session preview
    $("previewBmi").textContent = `${res.bmi.toFixed(1)}`;
    $("previewScore").textContent = `${res.totalScore}%`;
    $("previewWater").textContent = formatWater(res.waterTargetMl);
    $("previewCalories").textContent = `${formatNumberLocale(res.nutrition.tdee)} kcal`;

    // Status box
    const sumTpl = I18N[appState.lang].summary;
    const titleKey = res.levelKey === "lvlHealthy" ? "healthyTitle" : res.levelKey === "lvlImprove" ? "improveTitle" : "attentionTitle";
    const bodyKey = res.levelKey === "lvlHealthy" ? "healthyBody" : res.levelKey === "lvlImprove" ? "improveBody" : "attentionBody";

    $("statusTitle").textContent = sumTpl[titleKey];
    const bodyText = sumTpl[bodyKey]
      .replace("{score}", res.totalScore)
      .replace("{bmi}", res.bmi.toFixed(1))
      .replace("{bmiCat}", bmiCatText.toLowerCase());
    const moodNote = sumTpl.moodNotes[input.mood] || "";
    $("statusSummary").textContent = `${bodyText} ${moodNote}`;

    // Breakdown bars
    $("breakdownContainer").classList.remove("is-hidden");
    $("breakdownBars").innerHTML = res.breakdown
      .map((b) => {
        const barColor = b.score >= 75 ? "#2bb694" : b.score >= 50 ? "#4a90e2" : "#d96b43";
        return `
          <div class="breakdown__row">
            <span>${t(`categories.${b.labelKey}`)}</span>
            <div class="breakdown__bar"><i style="width:${b.score}%;background:${barColor}"></i></div>
            <span>${b.score}%</span>
          </div>`;
      })
      .join("");

    // Priority actions
    $("priorityHeading").classList.remove("is-hidden");
    const actions = buildPriorityActions(input, res);
    $("statusPoints").innerHTML = actions.map((a) => `<li>${a}</li>`).join("");

    // Recommended external articles
    renderRecommendedArticles(res);

    $("downloadImgBtn").disabled = false;
    $("downloadDocBtn").disabled = false;

    // Nutrition & Body Comp
    const nut = res.nutrition;
    $("bmrValue").textContent = `${formatNumberLocale(nut.bmr)} kcal`;
    $("tdeeValue").textContent = `${formatNumberLocale(nut.tdee)} kcal`;
    $("targetCalValue").textContent = `${formatNumberLocale(nut.targetCalories)} kcal`;
    $("targetCalNote").textContent = t(`categories.${nut.goalNoteKey}`);

    $("macroProtein").textContent = `${nut.proteinG} g`;
    $("macroCarbs").textContent = `${nut.carbsG} g`;
    $("macroFat").textContent = `${nut.fatG} g`;

    const totalMacroKcal = nut.proteinG * 4 + nut.carbsG * 4 + nut.fatG * 9;
    $("macroBarP").style.width = `${Math.round(((nut.proteinG * 4) / totalMacroKcal) * 100)}%`;
    $("macroBarC").style.width = `${Math.round(((nut.carbsG * 4) / totalMacroKcal) * 100)}%`;
    $("macroBarF").style.width = `${Math.round(((nut.fatG * 9) / totalMacroKcal) * 100)}%`;

    const bc = res.bodyComp;
    $("whtrValue").textContent = bc.whtr !== null
      ? `${bc.whtr} · ${t(`categories.${bc.whtrKey}`)}`
      : t("metrics.notProvided");
    $("bodyFatValue").textContent = bc.bodyFatPct !== null
      ? `${bc.bodyFatPct}%`
      : t("metrics.notProvided");
    $("hrZoneValue").textContent = bc.hrZones
      ? `Fat Burn ${bc.hrZones.fatBurnLow}–${bc.hrZones.fatBurnHigh} · Cardio ${bc.hrZones.cardioLow}–${bc.hrZones.cardioHigh} bpm`
      : "—";

    // Comparison Table
    let waterGap;
    if (appState.unit === "imperial") {
      const curOz = Math.round(Engine.convert.mlToFloz(input.waterMl));
      const tgtOz = Math.round(Engine.convert.mlToFloz(res.waterTargetMl));
      waterGap = curOz >= tgtOz
        ? `${t("metrics.onTarget")} (+${curOz - tgtOz} fl oz)`
        : `-${tgtOz - curOz} fl oz`;
    } else {
      waterGap = input.waterMl >= res.waterTargetMl
        ? `${t("metrics.onTarget")} (+${formatWater(input.waterMl - res.waterTargetMl)})`
        : `-${formatWater(res.waterTargetMl - input.waterMl)}`;
    }
    const sleepGap = input.sleepHours >= 7 && input.sleepHours <= 9
      ? t("metrics.onTarget")
      : input.sleepHours < 7
        ? `-${formatHours(7 - input.sleepHours)}`
        : `+${formatHours(input.sleepHours - 9)}`;
    const stepsGap = input.steps >= res.stepsTarget
      ? `${t("metrics.onTarget")} (+${formatNumberLocale(input.steps - res.stepsTarget)})`
      : `-${formatNumberLocale(res.stepsTarget - input.steps)}`;

    $("compareTableBody").innerHTML = `
      <tr>
        <td>${t("metrics.rowWater")}</td>
        <td>${formatWater(input.waterMl)}</td>
        <td>${formatWater(res.waterTargetMl)}</td>
        <td>${waterGap}</td>
      </tr>
      <tr>
        <td>${t("metrics.rowSleep")}</td>
        <td>${formatHours(input.sleepHours)}</td>
        <td>${appState.lang === "id" ? "7 – 9 jam" : "7 – 9h"}</td>
        <td>${sleepGap}</td>
      </tr>
      <tr>
        <td>${t("metrics.rowSteps")}</td>
        <td>${formatNumberLocale(input.steps)}</td>
        <td>${formatNumberLocale(res.stepsTarget)}</td>
        <td>${stepsGap}</td>
      </tr>
      <tr>
        <td>${t("metrics.rowWeight")}</td>
        <td>${formatWeight(input.weightKg)}</td>
        <td>${idealRange}</td>
        <td>${weightDiffText}</td>
      </tr>
    `;

    // Charts
    Charts.drawBarChart(
      $("healthCanvas"),
      [
        {
          label: t("categories.dimWater"),
          value: input.waterMl,
          target: res.waterTargetMl,
          displayValue: formatWater(input.waterMl),
          targetLabel: `Target ${formatWater(res.waterTargetMl)}`,
          color: "#4a90e2"
        },
        {
          label: t("categories.dimSleep"),
          value: input.sleepHours,
          target: 8,
          displayValue: formatHours(input.sleepHours),
          targetLabel: `Target ${formatHours(8)}`,
          color: "#2bb694"
        },
        {
          label: t("categories.dimSteps"),
          value: input.steps,
          target: res.stepsTarget,
          displayValue: formatNumberLocale(input.steps),
          targetLabel: `Target ${formatNumberLocale(res.stepsTarget)}`,
          color: "#7b8cff"
        }
      ],
      animateCharts
    );

    Charts.drawRadarChart(
      $("radarCanvas"),
      res.breakdown.map((b) => ({
        label: t(`categories.${b.labelKey}`),
        score: b.score
      })),
      animateCharts
    );

    syncWhatIfSliders(input, res);
  }

  function syncWhatIfSliders(input, res) {
    $("simWater").value = Engine.clamp(Math.round(input.waterMl / 100) * 100, 0, 4500);
    $("simSleep").value = Engine.clamp(Math.round(input.sleepHours * 2) / 2, 3, 12);
    $("simSteps").value = Engine.clamp(Math.round(input.steps / 100) * 100, 0, 20000);
    updateWhatIfDisplay();
  }

  function updateWhatIfDisplay() {
    const wMl = parseFloat($("simWater").value);
    const sH = parseFloat($("simSleep").value);
    const st = parseInt($("simSteps").value, 10);

    $("simWaterVal").textContent = formatWater(wMl);
    $("simSleepVal").textContent = formatHours(sH);
    $("simStepsVal").textContent = formatNumberLocale(st);

    if (!appState.hasResult || !appState.lastInput || !appState.lastResult) {
      $("simScoreValue").textContent = "—";
      $("simScoreDelta").textContent = "—";
      return;
    }

    const simInput = Object.assign({}, appState.lastInput, {
      waterMl: wMl,
      sleepHours: sH,
      steps: st
    });
    const simRes = Engine.analyze(simInput);
    const delta = simRes.totalScore - appState.lastResult.totalScore;
    $("simScoreValue").textContent = `${simRes.totalScore}%`;
    $("simScoreDelta").textContent = delta === 0 ? "0%" : delta > 0 ? `+${delta}%` : `${delta}%`;
    $("simScoreDelta").style.color = delta >= 0 ? "#2bb694" : "#d96b43";
  }

  function recalculateAndRender(animate = true) {
    if (!appState.lastInput) return;
    const updated = Object.assign({}, appState.lastInput, {
      bmiStandard: appState.bmiStandard,
      deepMode: appState.mode === "deep"
    });
    const res = Engine.analyze(updated);
    renderResult(updated, res, animate);
  }

  function fillDemoData() {
    clearErrors();
    const isImp = appState.unit === "imperial";
    $("weight").value = isImp ? "163" : "74";
    if (isImp) {
      $("heightFt").value = "5";
      $("heightIn").value = "7";
    } else {
      $("height").value = "170";
    }
    $("water").value = isImp ? "47" : "1400";
    $("sleep").value = "5.5";
    $("steps").value = "4200";
    $("mood").value = "Tired";
    $("age").value = "26";
    $("gender").value = "male";
    $("activity").value = "light";
    $("goal").value = "lose";
    $("waist").value = isImp ? "34" : "86";
    $("neck").value = isImp ? "14.5" : "37";
    $("rhr").value = "72";
    $("exerciseMin").value = "60";
    $("veggies").value = "2";
    $("sleepQuality").value = "poor";
    $("smoking").value = "no";

    const input = readAndValidateForm();
    if (input) {
      const res = Engine.analyze(input);
      renderResult(input, res, true);
      $("result").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderBedtimes() {
    const list = $("bedtimeList");
    const times = Engine.calculateBedtimes($("wakeTime").value || "06:00");
    const labels = [
      t("tools.cycleOptimal"),
      t("tools.cycleRecommended"),
      t("tools.cycleMinimum")
    ];
    list.innerHTML = times
      .map(
        (item, idx) => `
        <div class="bedtime-pill ${idx === 1 ? "bedtime-pill--best" : ""}">
          <strong>${item.time}</strong>
          <span>${labels[idx]}</span>
        </div>`
      )
      .join("");
  }

  function renderStressQuiz() {
    const selects = document.querySelectorAll(".stress-select");
    let total = 0;
    selects.forEach((s) => (total += parseInt(s.value, 10) || 0));
    $("stressScoreText").textContent = `${t("tools.stressScoreLabel")} ${total} / 12`;
    let advice = t("tools.stressLow");
    if (total >= 8) advice = t("tools.stressHigh");
    else if (total >= 4) advice = t("tools.stressMod");
    $("stressAdviceText").textContent = advice;
  }

  function renderArticleLibrary() {
    const grid = $("articleLibraryGrid");
    const langBuckets = ARTICLES[appState.lang];
    const all = [];
    const seen = new Set();
    Object.values(langBuckets).forEach((arr) => {
      arr.forEach((art) => {
        if (!seen.has(art.id)) {
          seen.add(art.id);
          all.push(art);
        }
      });
    });

    const filtered = appState.articleFilter === "all"
      ? all
      : all.filter((a) => a.topic === appState.articleFilter);

    const MIN_ARTICLES = 3;
    const hasMore = filtered.length > MIN_ARTICLES;
    const visible = hasMore && !appState.articlesExpanded
      ? filtered.slice(0, MIN_ARTICLES)
      : filtered;

    const topicMap = {
      nutrition: t("library.filterNutrition"),
      hydration: t("library.filterHydration"),
      sleep: t("library.filterSleep"),
      activity: t("library.filterActivity"),
      mental: t("library.filterMental")
    };

    grid.innerHTML = visible
      .map(
        (art) => `
        <a class="library-card tilt-3d" data-tilt-max="5.5" href="${art.url}" target="_blank" rel="noopener noreferrer">
          <div>
            <div class="ext-article-card__meta">
              <span class="topic-badge">${topicMap[art.topic] || art.topic}</span>
              <span class="source-label">${art.source}</span>
            </div>
            <h3>${art.title}</h3>
            <p>${art.summary}</p>
          </div>
          <span class="ext-article-card__cta">${t("result.openArticle")}</span>
        </a>`
      )
      .join("");

    const toggleWrap = $("libraryToggleWrap");
    const countInfo = $("articleCountInfo");
    const toggleBtn = $("toggleArticlesBtn");
    if (toggleWrap && countInfo && toggleBtn) {
      if (hasMore) {
        toggleWrap.classList.remove("is-hidden");
        countInfo.textContent = t("library.showingCount")
          .replace("{shown}", visible.length)
          .replace("{total}", filtered.length);
        toggleBtn.textContent = appState.articlesExpanded
          ? t("library.showLessArticles")
          : t("library.showMoreArticles").replace("{more}", filtered.length - MIN_ARTICLES);
      } else {
        toggleWrap.classList.add("is-hidden");
      }
    }

    if (global.HealthTrackMotion) global.HealthTrackMotion.refreshTilt();
  }

  function closeExportMenus() {
    const imgMenu = $("downloadImgMenu");
    const docMenu = $("downloadDocMenu");
    if (imgMenu) imgMenu.classList.add("is-hidden");
    if (docMenu) docMenu.classList.add("is-hidden");
    const imgBtn = $("downloadImgBtn");
    const docBtn = $("downloadDocBtn");
    if (imgBtn) imgBtn.setAttribute("aria-expanded", "false");
    if (docBtn) docBtn.setAttribute("aria-expanded", "false");
  }

  function buildExportPayload() {
    if (!appState.hasResult || !appState.lastResult || !appState.lastInput) return null;
    const r = appState.lastResult;
    const i = appState.lastInput;
    const nut = r.nutrition;
    const totalMacroKcal = nut.proteinG * 4 + nut.carbsG * 4 + nut.fatG * 9;
    const pPct = Math.round(((nut.proteinG * 4) / totalMacroKcal) * 100);
    const cPct = Math.round(((nut.carbsG * 4) / totalMacroKcal) * 100);

    const compareRows = Array.from($("compareTableBody").querySelectorAll("tr")).map((tr) =>
      Array.from(tr.querySelectorAll("td")).map((td) => td.textContent.trim())
    );

    const now = new Date();
    const dateLabel = now.toLocaleDateString(appState.lang === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    return {
      lang: appState.lang,
      dateLabel,
      modeLabel: `${appState.mode === "deep" ? t("tracker.modeDeep") : t("tracker.modeQuick")} · BMI ${i.bmiStandard === "asia" ? "Asia-Pasifik" : "WHO"}`,
      totalScore: r.totalScore,
      levelLabel: t(`categories.${r.levelKey}`),
      accent: r.accent,
      bmiText: $("bmiValue").textContent,
      bmiSub: $("bmiCategory").textContent,
      idealWeightText: $("idealWeightValue").textContent,
      idealWeightSub: $("idealWeightNote").textContent,
      waterTargetText: $("waterTargetValue").textContent,
      waterTargetSub: $("waterTargetNote").textContent,
      dailyQuickText: `${formatHours(i.sleepHours)} · ${formatNumberLocale(i.steps)}`,
      moodText: `Mood: ${i.mood}`,
      statusTitle: $("statusTitle").textContent,
      statusSummary: $("statusSummary").textContent,
      breakdown: r.breakdown.map((b) => ({
        label: t(`categories.${b.labelKey}`),
        score: b.score
      })),
      actions: buildPriorityActions(i, r),
      bmrText: $("bmrValue").textContent,
      tdeeText: $("tdeeValue").textContent,
      targetCalText: $("targetCalValue").textContent,
      proteinText: $("macroProtein").textContent,
      carbsText: $("macroCarbs").textContent,
      fatText: $("macroFat").textContent,
      macroPct: { p: pPct, c: cPct, f: Math.max(0, 100 - pPct - cPct) },
      whtrText: $("whtrValue").textContent,
      bodyFatText: $("bodyFatValue").textContent,
      hrZoneText: $("hrZoneValue").textContent,
      compareRows,
      disclaimer: t("result.disclaimer")
    };
  }

  function initTheme() {
    setTheme("light");
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
    if (global.HealthTrack3D) global.HealthTrack3D.setTheme(theme);
    if (appState.hasResult) {
      recalculateAndRender(false);
    } else {
      renderEmptyState();
    }
  }

  function bindEvents() {
    // Language toggle
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang");
        if (lang === appState.lang) return;
        appState.lang = lang;
        document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("is-active", b === btn));
        applyTranslations();
      });
    });

    // Unit toggle
    document.querySelectorAll("[data-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const unit = btn.getAttribute("data-unit");
        if (unit === appState.unit) return;
        const prev = appState.unit;
        appState.unit = unit;
        document.querySelectorAll("[data-unit]").forEach((b) => b.classList.toggle("is-active", b === btn));
        convertFormFields(prev, unit);
        updateUnitLabels();
        if (appState.hasResult) {
          recalculateAndRender(false);
        } else {
          renderEmptyState();
        }
      });
    });

    // Theme toggle
    $("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    });

    // Quick vs Deep mode
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.mode = btn.getAttribute("data-mode");
        document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
        $("deepSection").classList.toggle("is-hidden", appState.mode !== "deep");
        if (appState.hasResult) {
          const input = readAndValidateForm();
          if (input) {
            renderResult(input, Engine.analyze(input), false);
          }
        }
      });
    });

    // BMI standard toggle
    document.querySelectorAll("[data-bmi-std]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.bmiStandard = btn.getAttribute("data-bmi-std");
        document.querySelectorAll("[data-bmi-std]").forEach((b) => b.classList.toggle("is-active", b === btn));
        if (appState.hasResult) {
          recalculateAndRender(false);
        }
      });
    });

    // Gender toggle hides/shows hip field hint
    $("gender").addEventListener("change", () => {
      $("hipField").classList.toggle("is-hidden", $("gender").value !== "female");
    });
    $("hipField").classList.toggle("is-hidden", $("gender").value !== "female");

    // Form submit
    $("healthForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = readAndValidateForm();
      if (!input) return;
      const res = Engine.analyze(input);
      renderResult(input, res, true);
      $("result").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Demo buttons
    $("heroDemoBtn").addEventListener("click", fillDemoData);
    $("formDemoBtn").addEventListener("click", fillDemoData);

    // Reset button
    $("resetBtn").addEventListener("click", () => {
      $("healthForm").reset();
      clearErrors();
      appState.hasResult = false;
      appState.lastInput = null;
      appState.lastResult = null;
      renderEmptyState();
    });

    // Export dropdowns (Image PNG/JPG & Document PDF/Word — direct download, no print dialog)
    $("downloadImgBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = $("downloadImgMenu").classList.contains("is-hidden");
      closeExportMenus();
      if (willOpen) {
        $("downloadImgMenu").classList.remove("is-hidden");
        $("downloadImgBtn").setAttribute("aria-expanded", "true");
      }
    });

    $("downloadDocBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = $("downloadDocMenu").classList.contains("is-hidden");
      closeExportMenus();
      if (willOpen) {
        $("downloadDocMenu").classList.remove("is-hidden");
        $("downloadDocBtn").setAttribute("aria-expanded", "true");
      }
    });

    $("dlPngBtn").addEventListener("click", () => {
      closeExportMenus();
      const payload = buildExportPayload();
      if (payload && global.HealthTrackExport) global.HealthTrackExport.downloadImage(payload, "png");
    });

    $("dlJpgBtn").addEventListener("click", () => {
      closeExportMenus();
      const payload = buildExportPayload();
      if (payload && global.HealthTrackExport) global.HealthTrackExport.downloadImage(payload, "jpg");
    });

    $("dlPdfBtn").addEventListener("click", () => {
      closeExportMenus();
      const payload = buildExportPayload();
      if (payload && global.HealthTrackExport) global.HealthTrackExport.downloadPDF(payload);
    });

    $("dlWordBtn").addEventListener("click", () => {
      closeExportMenus();
      const payload = buildExportPayload();
      if (payload && global.HealthTrackExport) global.HealthTrackExport.downloadWord(payload);
    });

    document.addEventListener("click", closeExportMenus);

    // What-If sliders
    ["simWater", "simSleep", "simSteps"].forEach((id) => {
      $(id).addEventListener("input", updateWhatIfDisplay);
    });
    $("simResetBtn").addEventListener("click", () => {
      if (appState.lastInput && appState.lastResult) {
        syncWhatIfSliders(appState.lastInput, appState.lastResult);
      }
    });

    // Bedtime & Stress
    $("wakeTime").addEventListener("input", renderBedtimes);
    document.querySelectorAll(".stress-select").forEach((s) => {
      s.addEventListener("change", renderStressQuiz);
    });

    // Article topic filters + collapsible sidebar
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        appState.articleFilter = pill.getAttribute("data-topic");
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
        renderArticleLibrary();
      });
    });

    const sidebarToggle = $("topicSidebarToggle");
    if (sidebarToggle) {
      sidebarToggle.addEventListener("click", () => {
        const sidebar = $("topicSidebar");
        const nextCollapsed = !sidebar.classList.contains("is-collapsed");
        setTopicSidebarCollapsed(nextCollapsed, true);
      });
    }

    const articlesToggleBtn = $("toggleArticlesBtn");
    if (articlesToggleBtn) {
      articlesToggleBtn.addEventListener("click", () => {
        appState.articlesExpanded = !appState.articlesExpanded;
        renderArticleLibrary();
      });
    }

    Charts.bindBarHover($("healthCanvas"));
  }

  const SIDEBAR_STORAGE_KEY = "healthtrack_topic_sidebar_collapsed";

  function syncTopicSidebarTooltips() {
    const sidebar = $("topicSidebar");
    const toggle = $("topicSidebarToggle");
    if (toggle && sidebar) {
      const isCollapsed = sidebar.classList.contains("is-collapsed");
      const label = isCollapsed ? t("library.expandTopics") : t("library.collapseTopics");
      toggle.title = label;
      toggle.setAttribute("aria-label", label);
    }
    document.querySelectorAll("#topicFilterList .filter-pill").forEach((pill) => {
      const textEl = pill.querySelector(".topic-label");
      if (textEl) {
        const txt = textEl.textContent.trim();
        pill.setAttribute("data-tooltip", txt);
        pill.setAttribute("title", txt);
      }
    });
  }

  function setTopicSidebarCollapsed(collapsed, persist) {
    const sidebar = $("topicSidebar");
    const toggle = $("topicSidebarToggle");
    if (!sidebar || !toggle) return;
    sidebar.classList.toggle("is-collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
    syncTopicSidebarTooltips();
    if (persist) {
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "1" : "0");
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
    }
  }

  function initTopicSidebar() {
    let saved = false;
    try {
      saved = localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
    } catch (_) {
      saved = false;
    }
    setTopicSidebarCollapsed(saved, false);
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    initTheme();
    applyTranslations();
    initTopicSidebar();
  });
})(window);