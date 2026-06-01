import type { EgressReproContainer } from "./index";

declare global {
  interface Env {
    EGRESS_REPRO: DurableObjectNamespace<EgressReproContainer>;
  }
}
