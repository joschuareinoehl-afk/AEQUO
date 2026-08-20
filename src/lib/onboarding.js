import { isValidEmail } from "./user/model.js";

// Ported 1:1 from the original OB_STEPS / obCanNext logic, with one new
// first step: "account" (name + email — the simulated registration step).
export const OB_STEPS = ["account", "welcome", "interests", "goals", "occupation", "connectPrefs", "visibility"];

export function obCanNext(step, state) {
  if (step === "account") return state.account.name.trim().length > 0 && isValidEmail(state.account.email);
  const ob = state.ob;
  if (step === "welcome") return ob.welcome.length > 0;
  if (step === "interests") return ob.interests.length > 0;
  if (step === "goals") return ob.goals.length > 0;
  if (step === "occupation") return !!ob.occupation;
  if (step === "connectPrefs") return ob.connectPrefs.length > 0;
  return true;
}
