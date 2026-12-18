import type { Edge } from "@xyflow/react";
import type { ClaimItem, EvidenceItem, FactGraph } from "./graph-types";
import { STANCE_META, VERDICT_META } from "./visuals";
import { groupBy, aggregateStanceColor, conflictEdges } from "./graph-to-flow";

// Both circle views divide the canvas into claim sectors and question clusters.
export type RadialDepth = 0 | 1 | 2 | 3;

export interface RadialPosition {
  x: number; // centre-origin coordinates (Source at 0,0)
  y: number;
  angle: number; // radians — direction from the centre
  radius: number; // distance from centre
  depth: RadialDepth;
  diameter: number; // circle size — depth-only encoding (no data on size)
}

// Depth-only size encoding (ADR 0003): Source largest → Evidence smallest.
export const CIRCLE_DIAMETER: Record<RadialDepth, number> = { 0: 64, 1: 44, 2: 30, 3: 20 };

const TURN = 2 * Math.PI;
const FAN = (TURN * 2) / 3; // leave the incoming claim spoke clear
const PITCH = CIRCLE_DIAMETER[3] + 20;

export function radialLayout(graph: FactGraph) {
  return circleLayout(graph, "radial");
}

export function circleLayout(
  graph: FactGraph,
  view: "radial" | "spiral",
): Map<string, RadialPosition> {
  const spiral = view === "spiral";
  const positions = new Map<string, RadialPosition>();
  const place = (id: string, angle: number, radius: number, depth: RadialDepth) => {
    const point = {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
      angle,
      radius,
      depth,
      diameter: CIRCLE_DIAMETER[depth],
    };
    positions.set(id, point);
    return point;
  };
  place(graph.source.id, 0, 0, 0);
  const questions = groupBy(graph.questions, (q) => q.claimId);
  const evidence = groupBy(graph.evidence, (e) => e.questionId);
  const branches = graph.claims.map((claim) => {
    const clusters = (questions.get(claim.id) ?? []).map((q) => {
      const sources = evidence.get(q.id) ?? [];
      if (spiral) sources.sort((a, b) => (a.depth ?? Infinity) - (b.depth ?? Infinity));
      const radius = Math.max(60, ((sources.length - 1) * PITCH) / FAN);
      const extent = radius + (spiral ? PITCH : 0);
      return { q, sources, radius, extent };
    });
    return { claim, clusters };
  });
  // Reserve the diameter of the widest cluster in each slot. Equal slots keep
  // adjacent questions apart even when one claim has many more questions.
  const count = branches.reduce((sum, b) => sum + Math.max(1, b.clusters.length), 0);
  const step = TURN / Math.max(1, count);
  const extent = branches.reduce(
    (r, b) => b.clusters.reduce((m, c) => Math.max(m, c.extent), r),
    60,
  );
  const claimRadius = Math.max(100, (count * (CIRCLE_DIAMETER[1] + 20)) / TURN);
  const questionRadius = Math.max(
    claimRadius + extent + 46,
    (extent + 24) / Math.sin(Math.PI / Math.max(count, 2)),
  );
  let cursor = -Math.PI / 2;
  for (const { claim, clusters } of branches) {
    const slots = Math.max(1, clusters.length);
    const middle = cursor + ((slots - 1) * step) / 2;
    place(claim.id, middle, claimRadius, 1);
    clusters.forEach(({ q, sources, radius }, index) => {
      const angle = cursor + index * step + (spiral ? 0.42 : 0);
      const parent = place(q.id, angle, questionRadius, 2);
      sources.forEach((source, i) => {
        // Wind in hop order around the question itself. Radial uses a constant
        // distance, while Spiral increases the distance over the local arc.
        const fraction = sources.length === 1 ? 0.5 : i / (sources.length - 1);
        const direction = angle + (fraction - 0.5) * FAN + (spiral ? 0.35 : 0);
        const distance = radius + (spiral ? fraction * PITCH : 0);
        const x = parent.x + distance * Math.cos(direction);
        const y = parent.y + distance * Math.sin(direction);
        const offset = Math.atan2(
          Math.sin(direction - angle) * distance,
          questionRadius + Math.cos(direction - angle) * distance,
        );
        place(source.id, angle + offset, Math.hypot(x, y), 3);
      });
    });
    cursor += slots * step;
  }
  return positions;
}

// --- Edges -------------------------------------------------------------------------------------
// Structural spokes are thin (parentage is mostly carried by position) but carry the claim's colour
// so the source support reading back-propagates along source → claim → question; they fall back to
// the faint slate when nothing decides. The question→evidence spoke keeps its stance colour + text
// label (a non-colour read of stance, kept on purpose). The conflict overlay rides in as interior
// chords — the one edge that encodes what position doesn't.

const FAINT_STROKE = "#2b3645";

// Structural spokes stay thin (parentage is carried by position in the radial view) but take the
// claim's colour, so the source support reading propagates back along source → claim → question
// just as it does in the card view (#24): verdict colour once resolved, else the aggregate deciding
// stance of the evidence below, else the faint slate. `evidence` is the subtree under the node the
// spoke points at — the claim's whole set for source→claim, one question's set for claim→question.
function structuralStroke(claim: ClaimItem | undefined, evidence: EvidenceItem[]): string {
  if (claim?.verdict) return VERDICT_META[claim.verdict].color;
  return aggregateStanceColor(evidence) ?? FAINT_STROKE;
}

function spoke(source: string, target: string, stroke: string): Edge {
  return {
    id: `r-${source}-${target}`,
    source,
    target,
    type: "straight",
    style: { stroke, strokeWidth: 1 },
  };
}

function stanceSpoke(source: string, evId: string, stance: keyof typeof STANCE_META): Edge {
  const stroke = STANCE_META[stance].color;
  // The RadialLabelEdge custom edge renders the label from `data`, zoom-gated (#47), instead of
  // React Flow's always-on edge label. Stance colour stays on the stroke so the spoke still reads.
  return {
    id: `r-${source}-${evId}`,
    source,
    target: evId,
    type: "radialLabel",
    style: { stroke, strokeWidth: 1.5 },
    data: { stance: true, label: STANCE_META[stance].label, color: stroke },
  };
}

/** Structural spokes + stance-labelled evidence spokes + conflict chords for the radial view. */
export function buildRadialEdges(graph: FactGraph): Edge[] {
  const edges: Edge[] = [];
  const claimById = new Map(graph.claims.map((c) => [c.id, c]));
  const claimOfQuestion = new Map(graph.questions.map((q) => [q.id, q.claimId]));
  const evidenceByClaim = new Map<string, EvidenceItem[]>();
  const evidenceByQuestion = new Map<string, EvidenceItem[]>();
  const push = (map: Map<string, EvidenceItem[]>, key: string, ev: EvidenceItem) => {
    const bucket = map.get(key) ?? [];
    bucket.push(ev);
    map.set(key, bucket);
  };
  for (const ev of graph.evidence) {
    push(evidenceByQuestion, ev.questionId, ev);
    const claimId = claimOfQuestion.get(ev.questionId);
    if (claimId) push(evidenceByClaim, claimId, ev);
  }
  for (const claim of graph.claims)
    edges.push(
      spoke(
        graph.source.id,
        claim.id,
        structuralStroke(claim, evidenceByClaim.get(claim.id) ?? []),
      ),
    );
  for (const q of graph.questions)
    edges.push(
      spoke(
        q.claimId,
        q.id,
        structuralStroke(claimById.get(q.claimId), evidenceByQuestion.get(q.id) ?? []),
      ),
    );
  for (const ev of graph.evidence) edges.push(stanceSpoke(ev.questionId, ev.id, ev.stance));
  // Reuse the card view's conflict computation, but drop the card-specific handles (circles route
  // edges centre-to-centre) so the chord cuts straight across the interior. Route it through the
  // zoom-aware custom edge too, so the "conflicts" label fades with the spoke labels (#47).
  for (const ce of conflictEdges(graph)) {
    edges.push({
      ...ce,
      sourceHandle: undefined,
      targetHandle: undefined,
      type: "radialLabel",
      data: {
        label: typeof ce.label === "string" ? ce.label : "conflicts",
        color: (ce.style?.stroke as string) ?? undefined,
      },
    });
  }
  return edges;
}
