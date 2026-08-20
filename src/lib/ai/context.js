import { getReading } from "../wearable/index.js";

/**
 * The single place that turns raw app state into "what the AI knows about
 * you" — sleep, recovery, activity, training load, stress, goals,
 * interests, social activity, lifestyle preferences. Every recommendation
 * function in this module takes a context object built here, never raw
 * app state directly.
 *
 * This matters for the future real-AI integration (see engine.js): a real
 * model call needs exactly this — a compact, structured summary of the
 * user — as its prompt input. Keeping this as one function means that on
 * the day we wire up a real API, this is the function whose output
 * becomes the request body, unchanged.
 */
export function buildUserContext(state) {
  const reading = getReading(state.wearable);

  const joinedCount = Object.values(state.joinedEvents).filter(Boolean).length;
  const connectionsCount = Object.values(state.sentConnections).filter(Boolean).length;

  return {
    // Wearable / biometric signals — all derived from the same reading,
    // so a preset change moves every one of these together, consistently.
    sleep: reading.sleep,
    recovery: reading.recovery,
    stress: reading.stress,
    heartRate: reading.heartRate,
    restingHeartRate: reading.restingHeartRate,
    hrv: reading.hrv,
    steps: reading.steps,
    trainingLoad: reading.trainingLoad,

    // Profile: goals, interests, lifestyle preferences (collected at onboarding)
    goals: state.ob.goals,
    interests: state.ob.interests,
    sports: state.sports,
    connectPreferences: state.ob.connectPrefs,
    occupation: state.ob.occupation,
    location: state.location,

    // Social activity — a light signal, not a full history
    social: { eventsJoined: joinedCount, connectionsMade: connectionsCount },

    membership: state.membership,
  };
}
