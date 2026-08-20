import { PRESETS } from "../../data/mockData.js";

/**
 * The wearable simulation engine.
 *
 * Everything the app displays as "band data" — heart rate, resting heart
 * rate, HRV, steps, training load, plus sleep/recovery/stress themselves —
 * is derived from exactly three toggles (state.wearable.sleep/recovery/
 * stress), computed here, in one place. Before this, heart rate/HRV/steps
 * were static numbers in app state that never moved when you changed a
 * preset — real enough to look at, but not actually reactive. Deriving
 * them instead means every number on screen responds when a preset
 * changes, not just the AI's recommendation text.
 *
 * The correlations used below are simplified but directionally real:
 * better recovery tends to come with a lower resting heart rate and
 * higher HRV; higher stress nudges heart rate up and HRV down. None of
 * this is medical modeling — it's enough to make the simulation feel
 * coherent, which is all a pre-hardware demo needs.
 */
export function simulateReading(wearableState) {
  const sleep = PRESETS.sleep[wearableState.sleep];
  const recovery = PRESETS.recovery[wearableState.recovery];
  const stress = PRESETS.stress[wearableState.stress];

  const restingHeartRate = Math.round(68 - (recovery.val - 50) * 0.18);
  const heartRate = Math.round(restingHeartRate + stress.val * 0.12);
  const hrv = Math.round(40 + recovery.val * 0.5 - stress.val * 0.15);
  const steps = Math.round(6000 + recovery.val * 40 + (sleep.val - 50) * 20);

  const trainingLoad = recovery.val < 50 ? "Light" : recovery.val >= 85 ? "High" : "Moderate";

  return {
    heartRate,
    restingHeartRate,
    hrv,
    steps,
    trainingLoad,
    sleep: { score: sleep.val, label: sleep.label, duration: sleep.duration },
    recovery: { score: recovery.val, label: recovery.label },
    stress: { score: stress.val, label: stress.label },
  };
}
