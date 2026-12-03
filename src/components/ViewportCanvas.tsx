import { useEffect, useRef, useState } from "react";
import { mapEngine } from "@/engine/MapEngine";
import { useWorldStore } from "@/store/useWorldStore";

export function ViewportCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [cursor, setCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const brushMode = useWorldStore((s) => s.brushMode);
  const brushRadius = useWorldStore((s) => s.brushRadius);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { mapSize, seed } = useWorldStore.getState();
    mapEngine.init(canvas, mapSize, seed);

    const onResize = () => {
      mapEngine.computeFitTransform();
      mapEngine.paintViewport();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      mapEngine.zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY);
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  const applyTool = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const vx = e.clientX - rect.left;
    const vy = e.clientY - rect.top;

    const state = useWorldStore.getState();

    // Middle mouse button or "pan" mode pans the map
    if (e.buttons === 4 || state.brushMode === "pan") {
      mapEngine.panBy(e.clientX - lastPos.current.x, e.clientY - lastPos.current.y);
      lastPos.current = { x: e.clientX, y: e.clientY };
      return;
    }

    const isLowering = e.shiftKey || state.brushMode === "lower";
    const delta = isLowering ? -state.brushStrength : state.brushStrength;
    mapEngine.sculptAt(vx, vy, state.brushRadius, delta);
  };

  return (
    <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-[radial-gradient(circle_at_center,_#1a1824_0%,_#0c0b10_100%)]">
      <canvas
        ref={canvasRef}
        onPointerEnter={() => setCursor((c) => ({ ...c, visible: true }))}
        onPointerLeave={() => setCursor((c) => ({ ...c, visible: false }))}
        onPointerDown={(e) => {
          isDragging.current = true;
          lastPos.current = { x: e.clientX, y: e.clientY };
          applyTool(e);
        }}
        onPointerMove={(e) => {
          setCursor({ x: e.clientX, y: e.clientY, visible: true });
          if (isDragging.current) applyTool(e);
        }}
        className={
          brushMode === "pan"
            ? "block h-full w-full cursor-grab active:cursor-grabbing"
            : "block h-full w-full cursor-none"
        }
      />

      {/* Arcane Brush Preview Ring */}
      {cursor.visible && brushMode !== "pan" && (
        <div
          className="pointer-events-none fixed z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/80 shadow-[0_0_12px_rgba(245,158,11,0.35)]"
          style={{
            left: cursor.x,
            top: cursor.y,
            width: Math.max(8, brushRadius * 2 * mapEngine.zoom),
            height: Math.max(8, brushRadius * 2 * mapEngine.zoom),
          }}
        />
      )}
    </main>
  );
}
