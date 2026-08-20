import { simulateReading } from "./simulate.js";
import { WEARABLE_PROVIDERS, ACTIVE_PROVIDER } from "./providers.js";

/**
 * The one function every component calls for "what does the band say
 * right now" — never simulateReading() directly. That's deliberate: call
 * sites should never know or care whether the reading came from the
 * simulation or a real device.
 *
 * Today this always returns the simulation, synchronously. A real
 * integration later would look roughly like:
 *
 *   export async function getReading(wearableState, userId) {
 *     if (ACTIVE_PROVIDER === "whoop") {
 *       const raw = await fetchWhoopReading(userId);
 *       return normalizeWhoopReading(raw);
 *     }
 *     if (ACTIVE_PROVIDER === "apple_health") {
 *       const raw = await readHealthKitSamples(userId);
 *       return normalizeHealthKitReading(raw);
 *     }
 *     return simulateReading(wearableState); // fallback / demo mode
 *   }
 *
 * — async, provider-aware, but returning the exact same shape
 * ({ heartRate, restingHeartRate, hrv, steps, trainingLoad, sleep,
 * recovery, stress }) so nothing downstream (Home, Profile, the AI
 * context builder) needs to change when a real provider is added.
 */
export function getReading(wearableState) {
  return simulateReading(wearableState);
}

export { WEARABLE_PROVIDERS, ACTIVE_PROVIDER };
