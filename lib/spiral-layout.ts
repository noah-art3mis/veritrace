import type { FactGraph } from "./graph-types";
import { circleLayout, type RadialPosition } from "./radial-layout";

export type SpiralPosition = RadialPosition;
export { buildRadialEdges as buildSpiralEdges } from "./radial-layout";

export function spiralLayout(graph: FactGraph) {
  return circleLayout(graph, "spiral");
}
