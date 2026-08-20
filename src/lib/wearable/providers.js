/**
 * The set of data sources Aequo can, in principle, read band data from.
 * Only "simulated" is actually wired up today — everything else is a
 * documented placeholder for Stage 3 of the roadmap, not a working
 * integration. Nothing here should be read as a claim that a real WHOOP,
 * Garmin, Apple Watch, or Aequo Band is connected right now.
 */
export const WEARABLE_PROVIDERS = {
  simulated: {
    label: "Simulated (preview)",
    connected: true,
    description: "Adjustable test data — not a real device.",
  },
  apple_health: {
    label: "Apple Watch",
    connected: false,
    description: "Not yet connected. Requires HealthKit integration (iOS only).",
  },
  whoop: {
    label: "WHOOP",
    connected: false,
    description: "Not yet connected. Requires the WHOOP API (OAuth2).",
  },
  garmin: {
    label: "Garmin",
    connected: false,
    description: "Not yet connected. Requires the Garmin Health API.",
  },
  aequo_band: {
    label: "Aequo Band",
    connected: false,
    description: "Aequo's own hardware — planned for a later phase, once the software and community are proven (see the product roadmap).",
  },
};

export const ACTIVE_PROVIDER = "simulated";
