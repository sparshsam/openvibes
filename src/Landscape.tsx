import { useEffect, useRef } from "react";
import { random } from "./random.ts";
export function Landscape({ hue, seed }: { hue: number; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    function draw() {
      if (!window.ResizeObserver) return;
      const scale = Math.min(
        2,
        Math.sqrt(
          1500000 / Math.max(1, canvas.clientWidth * canvas.clientHeight),
        ),
      );
      const w = (canvas.width = Math.round(canvas.clientWidth * scale)),
        h = (canvas.height = Math.round(canvas.clientHeight * scale));
      if (!w || !h) return;
      const ctx = canvas.getContext("2d")!,
        rng = random(seed, "visual.horizon"),
        x = w / 2,
        y = h * 0.44,
        r = Math.min(h * 0.16, w * 0.14);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, h * 0.88);
      ["#bdffe4", "#499f94", "#18424b", "#081921", "#020608"].forEach(
        (color, i) => glow.addColorStop([0, 0.18, 0.42, 0.73, 1][i], color),
      );
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 1700; i++) {
        ctx.fillStyle = "rgba(222,255,248," + rng() * 0.84 + ")";
        ctx.beginPath();
        ctx.arc(w * rng(), h * rng() * 0.73, rng() ** 4 * 1.9 + 0.45, 0, 7);
        ctx.fill();
      }
      ctx.shadowColor = "#baffdc";
      ctx.shadowBlur = r * 0.45;
      ctx.fillStyle = "#dcffec";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.shadowBlur = 0;
      for (let k = 0; k < 6; k++) {
        const base = h * (0.58 + k * 0.047);
        const gradient = ctx.createLinearGradient(
          0,
          base - h * 0.24,
          0,
          base + h * 0.09,
        );
        gradient.addColorStop(
          0,
          ["#35716d", "#265962", "#174451", "#10323e", "#081e29", "#030d13"][k],
        );
        gradient.addColorStop(
          1,
          ["#82beb0", "#538d88", "#316467", "#183e49", "#0d252c", "#041017"][k],
        );
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, h);
        let walk = 0;
        for (let j = 0; j <= w; j++) {
          const a = j / h + k * 33,
            dist = Math.min(1, Math.abs(j - x) / (0.74 * h));
          walk = 0.968 * walk + (rng() - 0.5) * 0.005;
          const ridge =
            0.21 +
            0.09 * Math.sin(a * 6) +
            0.038 * Math.cos(a * 18) +
            0.014 * Math.sin(a * 52) +
            walk;
          ctx.lineTo(
            j,
            base +
              h * (0.065 - dist * ridge + walk * 0.55 - rng() ** 6 * k * 0.003),
          );
        }
        ctx.lineTo(w, h);
        ctx.fill();
      }
      const lake = h * 0.803;
      for (let j = 0; j < h - lake; j++) {
        ctx.globalAlpha = 0.62;
        ctx.drawImage(
          canvas,
          0,
          lake - j * 2,
          w,
          1,
          (rng() - 0.5) * j * 0.28,
          lake + j,
          w,
          1,
        );
        ctx.globalAlpha = rng() * 0.5;
        ctx.fillStyle = "#abffe1";
        ctx.fillRect(
          x + (rng() - 0.5) * (r + j * 0.95) - r * 0.14,
          lake + j,
          r * 0.3 * rng(),
          1,
        );
      }
      ctx.globalAlpha = 1;
    }
    if (!window.ResizeObserver || !canvas.getContext("2d")) return;
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [seed]);
  return (
    <canvas
      aria-hidden
      ref={ref}
      style={{ filter: "hue-rotate(" + hue + "deg)" }}
    />
  );
}
