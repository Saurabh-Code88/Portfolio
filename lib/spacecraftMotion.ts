import type { FlightPhase } from "./flightPath.ts";
import type { ReturnPhase } from "./stationReturnStatus.ts";

export type SpacecraftState = "idle" | "departure" | "flight" | "orbit" | "arrival" | "parked" | "hyperspace" | "return";

/** A readout of the existing controller, never a second animation clock. */
export function spacecraftState(phase: FlightPhase, parked: boolean, home: boolean, returning: ReturnPhase): SpacecraftState {
  if (returning === "departing") return "departure";
  if (returning === "hyperspace" || returning === "preparing") return "hyperspace";
  if (returning === "approach") return "return";
  if (parked || phase === "idle") return home ? "idle" : "parked";
  if (phase === "undock") return "departure";
  if (phase === "orbit") return "orbit";
  if (phase === "approach" || phase === "settle") return "arrival";
  return "flight";
}
