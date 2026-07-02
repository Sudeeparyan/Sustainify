import { useEffect, useRef } from "react";
import { buildCommunityScene } from "./community3d.js";

/* Thin React wrapper around the imperative Three.js community engine.
   Hands the controller back via onReady and streams projected home
   screen-positions to onProject each frame (for HTML BER labels). */
export default function CommunityCanvas({ homes, onReady, onProject }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctrl = buildCommunityScene(containerRef.current, homes);
    ctrl.setOrbitEnabled(false);
    ctrl.snapCamera("sky");
    onReady?.(ctrl);

    if (onProject) {
      ctrl.onTick(() => onProject(ctrl.getHomeScreenPositions()));
    }
    return () => ctrl.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />;
}
