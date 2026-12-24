(function (global) {
  "use strict";

  const KG_PER_LB = 0.45359237;
  const CM_PER_INCH = 2.54;
  const ML_PER_FLOZ = 29.5735;

  const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    athlete: 1.9
  };

  const ACTIVITY_WATER_BONUS_ML = {
    sedentary: 0,
    light: 200,
    moderate: 350,
    active: 550,
    athlete: 750
  };

  const ACTIVITY_STEPS_TARGET = {
    sedentary: 7500,
    light: 8500,
    moderate: 10000,
    active: 11000,
    athlete: 12000
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function round(value, digits = 1) {
    if (!Number.isFinite(value)) return 0;
    const factor = Math.pow(10, digits);
    return Math.round(value * factor) / factor;
  }

  // Unit conversions
  const convert = {
    lbToKg: (lb) => lb * KG_PER_LB,
    kgToLb: (kg) => kg / KG_PER_LB,
    ftInToCm: (ft, inches) => ((ft || 0) * 12 + (inches || 0)) * CM_PER_INCH,
    cmToFtIn: (cm) => {
      const totalInches = cm / CM_PER_INCH;
      const ft = Math.floor(totalInches / 12);
      const inches = round(totalInches - ft * 12, 1);
      if (inches >= 12) {
        return { ft: ft + 1, inches: 0 };
      }
      return { ft, inches };
    },
    inToCm: (inches) => inches * CM_PER_INCH,
    cmToIn: (cm) => cm / CM_PER_INCH,
    flozToMl: (oz) => oz * ML_PER_FLOZ,
    mlToFloz: (ml) => ml / ML_PER_FLOZ
  };

  // BMI classification & continuous bug-free scoring
  function getBmiThresholds(standard) {
    if (standard === "asia") {
      return { under: 18.5, normalMax: 23.0, overMax: 25.0 };
    }
    return { under: 18.5, normalMax: 25.0, overMax: 30.0 };
  }

  function getBmiKey(bmi, standard) {
    if (!Number.isFinite(bmi) || bmi <= 0) return "none";
    const t = getBmiThresholds(standard);
    if (bmi < t.under) return "bmiUnder";
    if (bmi < t.normalMax) return "bmiNormal";
    if (bmi < t.overMax) return "bmiOver";
    return "bmiObese";
  }

  function getBmiScore(bmi, standard) {
    if (!Number.isFinite(bmi) || bmi <= 0) return 0;
    const t = getBmiThresholds(standard);
    // Continuous ranges without gaps (fixes previous 24.9–25.0 and 29.9–30.0 bug)
    if (bmi >= t.under && bmi < t.normalMax) return 100;
    if (bmi >= 17.0 && bmi < t.under) return 75;
    if (bmi < 17.0) return 45;
    if (bmi >= t.normalMax && bmi < t.overMax) return 68;
    if (bmi >= t.overMax && bmi < t.overMax + 5) return 45;
    return 32;
  }

  function getIdealWeightRangeKg(heightCm, standard) {
    const heightM = heightCm / 100;
    const t = getBmiThresholds(standard);
    const minKg = t.under * heightM * heightM;
    const maxKg = (t.normalMax - 0.1) * heightM * heightM;
    return { minKg: round(minKg, 1), maxKg: round(maxKg, 1) };
  }

  // Personal water target (~33 ml/kg + activity bonus, clamped to realistic 1500–4500 ml)
  function getPersonalWaterTargetMl(weightKg, activity) {
    const base = weightKg * 33;
    const bonus = ACTIVITY_WATER_BONUS_ML[activity] || 0;
    return Math.round(clamp(base + bonus, 1500, 4500) / 50) * 50;
  }

  function getStepsTarget(activity) {
    return ACTIVITY_STEPS_TARGET[activity] || 10000;
  }

  function getWaterScore(waterMl, targetMl) {
    if (!Number.isFinite(waterMl) || waterMl <= 0) return 0;
    return clamp(Math.round((waterMl / targetMl) * 100), 0, 100);
  }

  function getSleepScore(sleepHours) {
    if (!Number.isFinite(sleepHours) || sleepHours <= 0) return 0;
    if (sleepHours >= 7 && sleepHours <= 9) return 100;
    if (sleepHours >= 6 && sleepHours < 7) return 78;
    if (sleepHours > 9 && sleepHours <= 10) return 84;
    if (sleepHours >= 5 && sleepHours < 6) return 56;
    if (sleepHours > 10 && sleepHours <= 11) return 68;
    return 32;
  }

  function getStepsScore(steps, targetSteps) {
    if (!Number.isFinite(steps) || steps <= 0) return 0;
    return clamp(Math.round((steps / targetSteps) * 100), 0, 100);
  }

  function getMoodScore(mood) {
    const map = { Happy: 100, Normal: 80, Tired: 52, Stress: 35 };
    return map[mood] ?? 0;
  }

  function getLifestyleScore(deep) {
    if (!deep) return null;
    const exScore = clamp(Math.round(((deep.exerciseMin || 0) / 150) * 100), 0, 100);
    const vegScore = clamp(Math.round(((deep.veggies || 0) / 5) * 100), 0, 100);
    const sqMap = { good: 100, fair: 72, poor: 40 };
    const sqScore = sqMap[deep.sleepQuality] ?? 72;
    const smokeMap = { no: 100, occasional: 60, daily: 25 };
    const smokeScore = smokeMap[deep.smoking] ?? 100;
    return Math.round(exScore * 0.35 + vegScore * 0.25 + sqScore * 0.2 + smokeScore * 0.2);
  }

  // BMR (Mifflin-St Jeor) & TDEE & Macros
  function calculateNutrition(weightKg, heightCm, age, gender, activity, goal) {
    const bmrBase = 10 * weightKg + 6.25 * heightCm - 5 * age;
    const bmr = Math.round(gender === "female" ? bmrBase - 161 : bmrBase + 5);
    const multiplier = ACTIVITY_MULTIPLIERS[activity] || 1.375;
    const tdee = Math.round(bmr * multiplier);

    let targetCalories = tdee;
    let goalNoteKey = "goalMaintain";
    if (goal === "lose") {
      targetCalories = Math.max(1200, tdee - 400);
      goalNoteKey = "goalDeficit";
    } else if (goal === "gain") {
      targetCalories = tdee + 300;
      goalNoteKey = "goalSurplus";
    }

    // Macros: Protein (g/kg based on goal), Fat 25% of calories, Carbs remaining
    const proteinPerKg = goal === "gain" ? 1.8 : goal === "lose" ? 1.6 : 1.4;
    const proteinG = Math.round(clamp(weightKg * proteinPerKg, 50, 220));
    const fatG = Math.round((targetCalories * 0.25) / 9);
    const remainingKcal = Math.max(200, targetCalories - proteinG * 4 - fatG * 9);
    const carbsG = Math.round(remainingKcal / 4);

    return { bmr, tdee, targetCalories, goalNoteKey, proteinG, carbsG, fatG };
  }

  // Optional body composition (WHtR + US Navy Body Fat %) & Heart Rate Zones
  function calculateBodyComposition(heightCm, gender, age, waistCm, neckCm, hipCm, rhr) {
    let whtr = null;
    let whtrKey = null;
    if (Number.isFinite(waistCm) && waistCm > 30 && heightCm > 50) {
      whtr = round(waistCm / heightCm, 2);
      if (whtr < 0.4) whtrKey = "whtrLow";
      else if (whtr < 0.5) whtrKey = "whtrHealthy";
      else if (whtr < 0.6) whtrKey = "whtrIncreased";
      else whtrKey = "whtrHigh";
    }

    let bodyFatPct = null;
    if (
      Number.isFinite(waistCm) && waistCm > 30 &&
      Number.isFinite(neckCm) && neckCm > 20 &&
      heightCm > 50
    ) {
      if (gender === "male" && waistCm > neckCm) {
        const bf = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
        if (Number.isFinite(bf) && bf >= 3 && bf <= 60) {
          bodyFatPct = round(bf, 1);
        }
      } else if (gender === "female" && Number.isFinite(hipCm) && hipCm > 40 && waistCm + hipCm > neckCm) {
        const bf = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.22100 * Math.log10(heightCm)) - 450;
        if (Number.isFinite(bf) && bf >= 8 && bf <= 65) {
          bodyFatPct = round(bf, 1);
        }
      }
    }

    let hrZones = null;
    if (Number.isFinite(age) && age >= 10 && age <= 100) {
      const maxHr = 220 - age;
      if (Number.isFinite(rhr) && rhr >= 35 && rhr <= 130 && rhr < maxHr) {
        // Karvonen formula
        const hrr = maxHr - rhr;
        hrZones = {
          maxHr,
          fatBurnLow: Math.round(rhr + hrr * 0.6),
          fatBurnHigh: Math.round(rhr + hrr * 0.7),
          cardioLow: Math.round(rhr + hrr * 0.7),
          cardioHigh: Math.round(rhr + hrr * 0.85)
        };
      } else {
        hrZones = {
          maxHr,
          fatBurnLow: Math.round(maxHr * 0.6),
          fatBurnHigh: Math.round(maxHr * 0.7),
          cardioLow: Math.round(maxHr * 0.7),
          cardioHigh: Math.round(maxHr * 0.85)
        };
      }
    }

    return { whtr, whtrKey, bodyFatPct, hrZones };
  }

  function getHealthLevelKey(score) {
    if (score >= 75) return "lvlHealthy";
    if (score >= 50) return "lvlImprove";
    return "lvlAttention";
  }

  function getAccentColor(levelKey) {
    if (levelKey === "lvlHealthy") return "#2bb694";
    if (levelKey === "lvlImprove") return "#4a90e2";
    return "#d96b43";
  }

  // Master analysis function (expects metric internal values)
  function analyze(input) {
    const heightM = input.heightCm / 100;
    const bmi = round(input.weightKg / (heightM * heightM), 1);
    const bmiKey = getBmiKey(bmi, input.bmiStandard);
    const idealWeight = getIdealWeightRangeKg(input.heightCm, input.bmiStandard);
    const waterTargetMl = getPersonalWaterTargetMl(input.weightKg, input.activity);
    const stepsTarget = getStepsTarget(input.activity);

    const bmiScore = getBmiScore(bmi, input.bmiStandard);
    const waterScore = getWaterScore(input.waterMl, waterTargetMl);
    const sleepScore = getSleepScore(input.sleepHours);
    const stepsScore = getStepsScore(input.steps, stepsTarget);
    const moodScore = getMoodScore(input.mood);
    const lifestyleScore = input.deepMode ? getLifestyleScore(input.deep) : null;

    let totalScore;
    if (lifestyleScore !== null) {
      totalScore = Math.round(
        bmiScore * 0.25 +
        waterScore * 0.17 +
        sleepScore * 0.17 +
        stepsScore * 0.13 +
        moodScore * 0.13 +
        lifestyleScore * 0.15
      );
    } else {
      totalScore = Math.round(
        bmiScore * 0.30 +
        waterScore * 0.20 +
        sleepScore * 0.20 +
        stepsScore * 0.15 +
        moodScore * 0.15
      );
    }
    totalScore = clamp(totalScore, 0, 100);

    const levelKey = getHealthLevelKey(totalScore);
    const accent = getAccentColor(levelKey);
    const nutrition = calculateNutrition(
      input.weightKg,
      input.heightCm,
      input.age,
      input.gender,
      input.activity,
      input.goal
    );
    const bodyComp = calculateBodyComposition(
      input.heightCm,
      input.gender,
      input.age,
      input.deep ? input.deep.waistCm : null,
      input.deep ? input.deep.neckCm : null,
      input.deep ? input.deep.hipCm : null,
      input.deep ? input.deep.rhr : null
    );

    const breakdown = [
      { key: "bmi", labelKey: "dimBmi", score: bmiScore },
      { key: "water", labelKey: "dimWater", score: waterScore },
      { key: "sleep", labelKey: "dimSleep", score: sleepScore },
      { key: "steps", labelKey: "dimSteps", score: stepsScore },
      { key: "mood", labelKey: "dimMood", score: moodScore }
    ];
    if (lifestyleScore !== null) {
      breakdown.push({ key: "lifestyle", labelKey: "dimLifestyle", score: lifestyleScore });
    }

    // Detect issue keys for priority actions & external article matching
    const issues = [];
    if (bmiKey === "bmiUnder") issues.push({ type: "bmi_underweight", score: bmiScore });
    if (bmiKey === "bmiOver" || bmiKey === "bmiObese") issues.push({ type: "bmi_overweight", score: bmiScore });
    if (waterScore < 80) issues.push({ type: "hydration", score: waterScore });
    if (sleepScore < 80) issues.push({ type: "sleep", score: sleepScore });
    if (stepsScore < 80) issues.push({ type: "activity", score: stepsScore });
    if (moodScore < 75) issues.push({ type: "mental", score: moodScore });
    if (lifestyleScore !== null && lifestyleScore < 75) issues.push({ type: "lifestyle", score: lifestyleScore });

    issues.sort((a, b) => a.score - b.score);

    return {
      bmi,
      bmiKey,
      idealWeight,
      waterTargetMl,
      stepsTarget,
      totalScore,
      levelKey,
      accent,
      breakdown,
      issues,
      nutrition,
      bodyComp,
      scores: { bmiScore, waterScore, sleepScore, stepsScore, moodScore, lifestyleScore }
    };
  }

  // Bedtime calculator (90-minute cycles + 15 min fall-asleep buffer)
  function calculateBedtimes(wakeTimeStr) {
    if (!wakeTimeStr || !wakeTimeStr.includes(":")) return [];
    const [h, m] = wakeTimeStr.split(":").map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return [];
    const wakeTotalMin = h * 60 + m;

    return [6, 5, 4].map((cycles) => {
      const sleepMin = cycles * 90 + 15;
      let bedMin = (wakeTotalMin - sleepMin) % 1440;
      if (bedMin < 0) bedMin += 1440;
      const bh = String(Math.floor(bedMin / 60)).padStart(2, "0");
      const bm = String(bedMin % 60).padStart(2, "0");
      return {
        cycles,
        time: `${bh}:${bm}`,
        hours: cycles * 1.5
      };
    });
  }

  global.HealthTrackEngine = {
    clamp,
    round,
    convert,
    analyze,
    calculateBedtimes
  };
})(window);
