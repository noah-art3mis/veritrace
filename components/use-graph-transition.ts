import type { AppNode } from "@/lib/graph-to-flow";
import type { ReactFlowInstance } from "@xyflow/react";
import { useLayoutEffect, useRef, useState } from "react";

// Measure in screen space because cards and circles have different origins,
// zoom levels and dimensions. Animate independent translate/scale properties
// so React Flow can keep writing its own transform as the simulation settles.
function measure(canvas: HTMLElement) {
  return Array.from(canvas.querySelectorAll<HTMLElement>(".react-flow__node[data-id]"), (node) => ({
    node,
    id: node.dataset.id!,
    rect: node.getBoundingClientRect(),
  }));
}

export function useGraphTransition(view: string, motion: boolean) {
  const [switching, setSwitching] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const fitRef = useRef<ReactFlowInstance<AppNode>["fitView"]>(null);
  const previous = useRef(new Map<string, DOMRect>());

  function capture() {
    if (!motion || !canvas.current) return;
    previous.current = new Map(measure(canvas.current).map(({ id, rect }) => [id, rect]));
    setSwitching(previous.current.size > 0);
  }

  useLayoutEffect(() => {
    const root = canvas.current;
    if (!root || !motion || !previous.current.size) return;
    const animations: Animation[] = [];
    let active = true;
    const frame = requestAnimationFrame(async () => {
      await fitRef.current?.({ padding: 0.15, duration: 0 });
      if (!active) return;
      const before = previous.current;
      previous.current = new Map();
      const timing = { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      for (const { node, id, rect } of measure(root)) {
        const old = before.get(id);
        if (!old || !rect.width || !rect.height) continue;
        // Finish the entrance pop so it doesn't hide the moving card.
        for (const a of node.firstElementChild?.getAnimations() ?? []) {
          if (a instanceof CSSAnimation && ["vt-pop", "vt-pop-scale"].includes(a.animationName))
            a.finish();
        }
        const zoom = rect.width / node.offsetWidth;
        const dx = old.left - rect.left + (old.width - rect.width) / 2;
        const dy = old.top - rect.top + (old.height - rect.height) / 2;
        animations.push(
          node.animate(
            [
              {
                translate: `${dx / zoom}px ${dy / zoom}px`,
                scale: `${old.width / rect.width} ${old.height / rect.height}`,
              },
              { translate: "0px 0px", scale: "1 1" },
            ],
            timing,
          ),
        );
      }
      for (const layer of root.querySelectorAll(
        ".react-flow__edges, .react-flow__edgelabel-renderer",
      )) {
        animations.push(layer.animate([{ opacity: 0 }, { opacity: 1 }], timing));
      }
      void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
        if (active) setSwitching(false);
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      for (const animation of animations) animation.cancel();
    };
  }, [view, motion]);
  return { canvas, capture, fitRef, switching: motion && switching };
}
