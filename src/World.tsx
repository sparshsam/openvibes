import { useEffect, useRef, useState } from "react";
import { Landscape } from "./Landscape";
import { resolve, approach } from "./environment";
import { localHour } from "./session";
import type { State } from "./data";
import type { Player } from "./player";
import type { Renderer } from "./scenes";
export function World({
  state,
  player,
  playing,
  hue,
}: {
  state: State;
  player: Player;
  playing: boolean;
  hue: number;
}) {
  const { current: c, display, motion, eco } = state;
  const canvas = useRef<HTMLCanvasElement>(null),
    latest = useRef(c);
  const [fallback, fail] = useState(false);
  latest.current = c;
  const horizon = c.world === "Horizon";
  useEffect(() => {
    if (horizon || display === "Audio only") return;
    fail(false);
    const el = canvas.current;
    if (!el || !window.ResizeObserver) return;
    const ctx = el.getContext("2d");
    if (!ctx) {
      fail(true);
      return;
    }
    let closed = false,
      frame = 0,
      then = 0,
      low = eco,
      slow = 0,
      render: Renderer | undefined;
    let time = player.summary.time,
      harmony = 0;
    const target = resolve(c, localHour(), time);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function resize() {
      if (!el || document.hidden) return;
      const scale = Math.min(
        low ? 1 : 1.7,
        Math.sqrt(
          (low ? 550000 : 1500000) /
            Math.max(1, el.clientWidth * el.clientHeight),
        ),
      );
      el.width = Math.max(1, el.clientWidth * scale);
      el.height = Math.max(1, el.clientHeight * scale);
    }
    function animate(now: number) {
      if (closed || document.hidden || !render || !ctx) return;
      const moving =
        playing &&
        motion !== "Static" &&
        display === "Living" &&
        !reduced.matches;
      if (moving) frame = requestAnimationFrame(animate);
      if (then && now - then < 1000 / (low ? 12 : 24)) return;
      const dt = then ? Math.min(0.1, (now - then) / 1000) : 0;
      then = now;
      if (moving) {
        time +=
          dt * target.rate * (0.25 + target.motion * 1.5) +
          dt * (player.summary.time - time);
        harmony += dt * (player.summary.harmony - harmony);
      }
      const start = performance.now();
      approach(target, resolve(latest.current, localHour(), time), dt ? dt : 1);
      try {
        render(ctx, time, target, harmony);
      } catch {
        cancelAnimationFrame(frame);
        fail(true);
        return;
      }
      slow = performance.now() - start > 22 ? slow + 1 : Math.max(0, slow - 1);
      if (!low && slow > 12) {
        low = true;
        resize();
      }
    }
    function restart() {
      cancelAnimationFrame(frame);
      then = 0;
      if (!document.hidden && !closed) {
        resize();
        time = player.summary.time;
        animate(performance.now());
      }
    }
    const observer = new ResizeObserver(restart);
    observer.observe(el);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    el.addEventListener("contextrestored", restart);
    import("./scenes")
      .then(({ scene }) => {
        if (!closed) {
          render = scene(c.world, c.seed);
          if (import.meta.env.PROD && "serviceWorker" in navigator)
            void navigator.serviceWorker.ready.then((reg) =>
              reg.active?.postMessage("keep-scenes"),
            );
          restart();
        }
      })
      .catch(() => {
        if (!closed) fail(true);
      });
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", restart);
      reduced.removeEventListener("change", restart);
      el.removeEventListener("contextrestored", restart);
    };
  }, [c.world, c.seed, playing, motion, display, eco, player, horizon]);
  if (display === "Audio only") return <div className="quiet" />;
  if (horizon) return <Landscape hue={hue} seed={c.seed} />;
  return (
    <>
      <canvas
        key={c.world}
        hidden={fallback}
        ref={canvas}
        className="world"
        aria-hidden="true"
      />
      {fallback && (
        <>
          <Landscape hue={hue} seed={c.seed} />
          <small role="status">World unavailable. Showing Horizon.</small>
        </>
      )}
    </>
  );
}
