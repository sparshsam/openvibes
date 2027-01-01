import { random } from "./random.ts";
import type { Targets } from "./environment.ts";
export const tau = 2 * Math.PI;
export function field(x: number, seed: number) {
  const k = Math.floor(x),
    f = x - k,
    s = f * f * (3 - 2 * f);
  return (
    (1 - s) * Math.sin(k * 137.1 + seed) + s * Math.sin((k + 1) * 137.1 + seed)
  );
}
export function terrain(x: number, t: number, seed: number) {
  const u = x + 0.25 * field(x + t, seed);
  return (
    0.6 * field(u, seed) +
    0.27 * field(2 * u + t, seed) +
    0.13 * field(u * 5 - t, seed)
  );
}
export type Renderer = (
  ctx: CanvasRenderingContext2D,
  t: number,
  env: Targets,
  harmony: number,
) => void;
export function scene(world: string, seed: number): Renderer {
  const draw = random(seed, "visual/" + world);
  const points = Array.from({ length: 420 }, () => [
    draw(),
    draw(),
    draw(),
    draw(),
  ]);
  const offset = draw() * 100;
  return (ctx, t, env, harmony) => {
    const w = ctx.canvas.width,
      h = ctx.canvas.height;
    const bright = 0.69 + env.intensity * 0.5 + env.light * 0.13;
    const count = Math.floor(184 + env.complexity * 230);
    const sway = 0.5 + 0.5 * Math.sin(t * 0.065 + harmony * 0.12);
    const drift = t * 0.07 + offset;
    const tint = (base: number) => base + (env.warmth - 0.5) * -42;
    function glow(
      x: number,
      y: number,
      r: number,
      hue: number,
      opacity: number,
    ) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(
        0,
        "hsla(" + hue + ",82%,66%," + Math.min(1, opacity * bright) + ")",
      );
      g.addColorStop(1, "hsla(" + hue + ",86%,32%,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function sky(top: string, bottom: string) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    function dust(speed: number, hue: number) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, r] = points[i],
          a = (x + 0.024 * Math.sin(drift + z * 9)) * w,
          b = ((1 + ((y - t * speed * (0.3 + z)) % 1)) % 1) * h;
        ctx.fillStyle = "hsla(" + hue + ",84%,86%," + (0.16 + z * 0.65) + ")";
        ctx.beginPath();
        ctx.arc(a, b, 0.38 + r * r * (1 + env.depth * 2), 0, tau);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "source-over";
    if (world === "Aurora") {
      sky("#010715", "#144348");
      dust(0.0005, 180);
      ctx.globalCompositeOperation = "lighter";
      for (let band = 0; band < 3; band++) {
        const width = w / 186;
        for (let j = 0; j < 186; j++) {
          const x = j / 186;
          const edge =
            h *
            (0.46 +
              0.085 * band +
              0.12 * terrain(x * 5 + band, drift * 0.53, offset) +
              0.08 * Math.cos(x * 8 + drift));
          const rise = h * (0.18 + 0.33 * points[j][2] + 0.14 * sway);
          const g = ctx.createLinearGradient(
            0,
            edge - rise,
            0,
            edge + h * 0.08,
          );
          const hue = tint(148 + band * 35);
          g.addColorStop(0, "transparent");
          g.addColorStop(
            0.76,
            "hsla(" + hue + ",90%,48%," + bright * 0.22 + ")",
          );
          g.addColorStop(
            0.87,
            "hsla(" + hue + ",92%,71%," + bright * 0.44 + ")",
          );
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.fillRect(j * width, edge - rise, width + 1, rise + h * 0.08);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let j = 0; j <= 200; j++)
        ctx.lineTo(
          (w * j) / 200,
          h * (0.75 + 0.1 * terrain(j / 18, 0, offset)),
        );
      ctx.lineTo(w, h);
      ctx.fillStyle = "#04131a";
      ctx.fill();
    } else if (world === "Cosmos") {
      sky("#040311", "#100c26");
      ctx.globalCompositeOperation = "lighter";
      ctx.save();
      ctx.translate(w * 0.5, h * 0.49);
      ctx.rotate(-0.3 + 0.06 * Math.sin(drift));
      ctx.scale(1, 0.56);
      for (let i = 0; i < 53; i++) {
        const [x, y, z] = points[i],
          a = x * 7 + drift * 0.11 + (i % 2) * Math.PI;
        glow(
          x * w * 0.48 * Math.cos(a),
          x * h * 0.54 * Math.sin(a) + (y - 0.5) * h * 0.13,
          h * (0.16 + z * 0.24),
          tint(209 + x * 102),
          0.11,
        );
      }
      glow(0, 0, h * 0.44, 36, 0.58);
      ctx.restore();
      dust(0.0009, 240);
    } else if (world === "Tide") {
      sky("#0b203f", "#ffb795");
      glow(w * 0.53, h * 0.48, h * 0.4, tint(34), 0.84);
      ctx.fillStyle = "#fff2ce";
      ctx.beginPath();
      ctx.arc(0.53 * w, 0.46 * h, h * 0.061, 0, tau);
      ctx.fill();
      ctx.fillStyle = "#103751";
      ctx.fillRect(0, 0.51 * h, w, h);
      for (let j = 0; j < 68; j++) {
        const z = j / 67;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const x = i * 0.01;
          ctx.lineTo(
            x * w,
            h *
              (0.51 +
                0.52 * z ** 1.5 +
                (0.003 + 0.038 * z) *
                  terrain(x * (24 - z * 20) + j * 0.46, drift * 2, offset)),
          );
        }
        ctx.strokeStyle =
          "hsla(" +
          tint(182 + z * 30) +
          ",67%,65%," +
          (0.12 + 0.25 * points[j][0]) +
          ")";
        ctx.lineWidth = 1 + z * 3;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,219,175,.54)";
        ctx.fillRect(
          w *
            (0.53 +
              (points[j][1] - 0.5) * z * 0.28 +
              0.022 * Math.sin(j + drift)),
          h * (0.51 + 0.45 * z * z),
          w * 0.055 * points[j][2],
          1.6,
        );
      }
    } else if (world === "Ember") {
      sky("#0c060b", "#4e160a");
      ctx.globalCompositeOperation = "lighter";
      glow(0.5 * w, h * 0.87, h * 0.75, tint(16), 0.45);
      for (let i = 0; i < 32; i++) {
        const [x, y, z] = points[i],
          p = (y + t * 0.069) % 1;
        glow(
          w *
            (0.5 +
              (x - 0.5) * 0.53 * (1 - p) +
              0.032 * Math.sin(drift * 4 + z * 6)),
          h * (0.91 - 0.51 * p),
          h * (0.04 + 0.15 * z),
          tint(14 + 22 * z),
          0.42 * (1 - p),
        );
      }
      dust(0.048, 33);
    } else if (world === "Monsoon") {
      sky("#132032", "#556c80");
      for (let i = 0; i < 30; i++) {
        const [x, y, z] = points[i];
        glow(
          ((x + drift * 0.03) % 1) * w,
          h * (0.16 + y * 0.29),
          h * (0.24 + z * 0.3),
          213,
          0.1,
        );
      }
      for (let i = 0; i < count; i++) {
        const [x, y, z, r] = points[i],
          p = (y + t * (0.32 + 0.22 * z)) % 1;
        const a = w * ((x + 0.13 * (1 - p)) % 1),
          b = h * p;
        ctx.strokeStyle = "rgba(198,230,255," + (0.1 + 0.36 * r) + ")";
        ctx.beginPath();
        if (p < 0.73) {
          ctx.moveTo(a, b);
          ctx.lineTo(a - 3, b + 9 + z * 19);
        } else
          ctx.ellipse(
            w * x,
            h * (0.72 + 0.2 * r),
            1 + (p - 0.73) * 80,
            1 + (p - 0.73) * 14,
            0,
            0,
            tau,
          );
        ctx.stroke();
      }
    } else if (world === "Abyss") {
      sky("#0d676d", "#01061a");
      for (let i = 0; i < 15; i++) {
        const a =
          w * (0.48 + 0.35 * (points[i][0] - 0.5) + 0.03 * Math.sin(drift + i));
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#9cf6f62b");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(a, 0);
        ctx.lineTo(a + w * (i / 15 - 0.5), h);
        ctx.lineTo(a + w * (i / 15 - 0.39), h);
        ctx.fill();
      }
      glow(0.47 * w, 0, h * 0.62, tint(168), 0.5);
      dust(0.012, 178);
    } else {
      sky("#080a20", "#201336");
      glow(0.5 * w, 0.5 * h, 0.48 * h, tint(290), 0.42);
      ctx.save();
      ctx.translate(0.5 * w, 0.5 * h);
      ctx.rotate(drift * 0.19);
      for (let i = 0; i < count; i++) {
        const p = i / count,
          a = i * 2.399963 + Math.sin(drift) * p * 0.28,
          r = Math.sqrt(p) * Math.min(w, h) * (0.27 + sway * 0.09);
        ctx.strokeStyle =
          "hsla(" +
          tint(156 + p * 172) +
          ",80%,78%," +
          (0.28 + 0.4 * (1 - p)) +
          ")";
        ctx.beginPath();
        ctx.ellipse(
          r * Math.cos(a),
          r * Math.sin(a),
          h * (0.018 + p * 0.08),
          h * (0.006 + p * 0.018),
          a + drift * 0.14,
          0,
          tau,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";
  };
}
