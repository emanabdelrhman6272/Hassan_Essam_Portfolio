import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const MECHATRONICS_SYMBOLS = [
  "ROS 2",
  "PID",
  "PWM",
  "STM32",
  "ESP32",
  "CAN",
  "UART",
  "SPI",
  "I2C",
  "PCB",
  "CAD",
  "C++",
  "MCU",
  "G-Code",
  "Ω",
  "μF",
  "5V",
  "ω = dθ/dt",
  "ADC",
  "RTOS",
];

interface Point {
  x: number;
  y: number;
}

interface Trace {
  points: Point[];
  lengths: number[];
  totalLength: number;
  progress: number;
  speed: number;
  isCyan: boolean;
}

interface Gear {
  xRatio: number;
  yRatio: number;
  radius: number;
  teeth: number;
  rotation: number;
  speed: number;
  spokes: number;
}

interface SymbolItem {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  isCyan: boolean;
  alpha: number;
}

const createTrace = (width: number, height: number): Trace => {
  const step = 30;
  const cols = Math.max(Math.floor(width / step), 10);
  const rows = Math.max(Math.floor(height / step), 10);

  let cx = Math.floor(Math.random() * cols) * step;
  let cy = Math.floor(Math.random() * rows) * step;

  const points: Point[] = [{ x: cx, y: cy }];
  const segmentCount = 3 + Math.floor(Math.random() * 4);
  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 1 },
    { dx: -1, dy: 1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: -1 },
  ];

  let prevDir = directions[Math.floor(Math.random() * 4)];

  for (let i = 0; i < segmentCount; i++) {
    const useDiagonal = i % 2 === 1 && Math.random() > 0.35;
    let dir = useDiagonal
      ? directions[4 + Math.floor(Math.random() * 4)]
      : directions[Math.floor(Math.random() * 4)];

    if (dir.dx === -prevDir.dx && dir.dy === -prevDir.dy) {
      dir = { dx: prevDir.dy, dy: prevDir.dx };
    }
    prevDir = dir;

    const units = useDiagonal
      ? 1 + Math.floor(Math.random() * 2)
      : 2 + Math.floor(Math.random() * 4);

    cx = Math.max(0, Math.min(width, cx + dir.dx * units * step));
    cy = Math.max(0, Math.min(height, cy + dir.dy * units * step));

    const last = points[points.length - 1];
    if (last.x !== cx || last.y !== cy) {
      points.push({ x: cx, y: cy });
    }
  }

  const lengths: number[] = [];
  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y,
    );
    lengths.push(len);
    totalLength += len;
  }

  return {
    points,
    lengths,
    totalLength: Math.max(totalLength, 1),
    progress: Math.random(),
    speed: 0.0012 + Math.random() * 0.0018,
    isCyan: Math.random() > 0.45,
  };
};

const getPointAtDistance = (trace: Trace, dist: number): Point => {
  let remaining = dist;
  for (let i = 0; i < trace.lengths.length; i++) {
    if (remaining <= trace.lengths[i] || i === trace.lengths.length - 1) {
      const t =
        trace.lengths[i] > 0 ? Math.min(remaining / trace.lengths[i], 1) : 0;
      const p1 = trace.points[i];
      const p2 = trace.points[i + 1];
      return {
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
      };
    }
    remaining -= trace.lengths[i];
  }
  return trace.points[0];
};

const drawGear = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  teeth: number,
  rotation: number,
  strokeColor: string,
  spokes: number,
) => {
  const outerR = radius;
  const rootR = radius * 0.87;
  const innerRimR = radius * 0.72;
  const hubR = radius * 0.24;
  const shaftR = radius * 0.1;
  const step = (Math.PI * 2) / teeth;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = "round";

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;

    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    } else {
      ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    }
    ctx.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerRimR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, (outerR + rootR) / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < spokes; i++) {
    const angle = (i * Math.PI * 2) / spokes;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * hubR, Math.sin(angle) * hubR);
    ctx.lineTo(Math.cos(angle) * innerRimR, Math.sin(angle) * innerRimR);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, hubR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, shaftR, 0, Math.PI * 2);
  ctx.stroke();

  const cross = shaftR * 1.65;
  ctx.beginPath();
  ctx.moveTo(-cross, 0);
  ctx.lineTo(cross, 0);
  ctx.moveTo(0, -cross);
  ctx.lineTo(0, cross);
  ctx.stroke();

  ctx.restore();
};

const DynamicBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<Point>({ x: -1000, y: -1000 });
  const { resolvedTheme } = useTheme();

  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (spotlightRef.current) {
        spotlightRef.current.style.background = isDark
          ? `radial-gradient(650px circle at ${e.clientX}px ${e.clientY}px, rgba(34, 211, 238, 0.08), rgba(59, 130, 246, 0.05) 35%, transparent 70%)`
          : `radial-gradient(650px circle at ${e.clientX}px ${e.clientY}px, rgba(14, 165, 233, 0.06), transparent 70%)`;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let traces: Trace[] = [];
    let symbols: SymbolItem[] = [];

    const gears: Gear[] = [
      {
        xRatio: 0.94,
        yRatio: 0.14,
        radius: 118,
        teeth: 18,
        rotation: 0,
        speed: 0.0014,
        spokes: 6,
      },
      {
        xRatio: 0.94,
        yRatio: 0.14,
        radius: 68,
        teeth: 11,
        rotation: 0.3,
        speed: -0.0023,
        spokes: 5,
      },
      {
        xRatio: 0.06,
        yRatio: 0.86,
        radius: 145,
        teeth: 22,
        rotation: 0.15,
        speed: -0.001,
        spokes: 6,
      },
    ];

    const initScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      gears[1].radius = width < 640 ? 44 : 68;
      gears[0].radius = width < 640 ? 78 : 118;
      gears[2].radius = width < 640 ? 92 : 145;

      const traceCount = Math.min(Math.floor((width * height) / 70000), 16);
      traces = Array.from({ length: Math.max(traceCount, 8) }, () =>
        createTrace(width, height),
      );

      const symbolCount = Math.min(Math.floor((width * height) / 65000), 16);
      symbols = Array.from({ length: Math.max(symbolCount, 6) }, (_, i) => ({
        text: MECHATRONICS_SYMBOLS[i % MECHATRONICS_SYMBOLS.length],
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        size: 11 + Math.floor(Math.random() * 4),
        isCyan: i % 2 === 0,
        alpha: 0.14 + Math.random() * 0.12,
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const gearStroke = isDark
        ? "rgba(56, 189, 248, 0.085)"
        : "rgba(37, 99, 235, 0.07)";
      const blueTrace = isDark
        ? "rgba(59, 130, 246, 0.16)"
        : "rgba(37, 99, 235, 0.12)";
      const cyanTrace = isDark
        ? "rgba(34, 211, 238, 0.16)"
        : "rgba(14, 165, 233, 0.12)";
      const bluePulse = isDark
        ? "rgba(96, 165, 250, 0.9)"
        : "rgba(37, 99, 235, 0.75)";
      const cyanPulse = isDark
        ? "rgba(103, 232, 249, 0.9)"
        : "rgba(2, 132, 199, 0.75)";

      const g0x = width * gears[0].xRatio;
      const g0y = height * gears[0].yRatio;
      const g1Distance = (gears[0].radius + gears[1].radius) * 0.935;
      const g1x = g0x - g1Distance * 0.82;
      const g1y = g0y + g1Distance * 0.57;

      const g2x = width * gears[2].xRatio;
      const g2y = height * gears[2].yRatio;

      if (!prefersReducedMotion) {
        gears[0].rotation += gears[0].speed;
        gears[1].rotation += gears[1].speed;
        gears[2].rotation += gears[2].speed;
      }

      drawGear(
        ctx,
        g0x,
        g0y,
        gears[0].radius,
        gears[0].teeth,
        gears[0].rotation,
        gearStroke,
        gears[0].spokes,
      );
      drawGear(
        ctx,
        g1x,
        g1y,
        gears[1].radius,
        gears[1].teeth,
        gears[1].rotation,
        gearStroke,
        gears[1].spokes,
      );
      drawGear(
        ctx,
        g2x,
        g2y,
        gears[2].radius,
        gears[2].teeth,
        gears[2].rotation,
        gearStroke,
        gears[2].spokes,
      );

      const mouse = mouseRef.current;

      for (const trace of traces) {
        const start = trace.points[0];
        const end = trace.points[trace.points.length - 1];
        const baseColor = trace.isCyan ? cyanTrace : blueTrace;
        const pulseColor = trace.isCyan ? cyanPulse : bluePulse;

        ctx.save();
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = 1.15;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        for (let i = 1; i < trace.points.length; i++) {
          ctx.lineTo(trace.points[i].x, trace.points[i].y);
        }
        ctx.stroke();

        for (const pad of [start, end]) {
          const distToMouse = Math.hypot(mouse.x - pad.x, mouse.y - pad.y);
          const nearMouse = distToMouse < 150;
          ctx.beginPath();
          ctx.arc(pad.x, pad.y, nearMouse ? 4 : 2.8, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? "#060a12" : "#f8fafc";
          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = nearMouse ? pulseColor : baseColor;
          ctx.stroke();
        }

        if (!prefersReducedMotion) {
          trace.progress += trace.speed;
          if (trace.progress > 1.25) {
            trace.progress = -0.15;
          }
        }

        if (trace.progress >= 0 && trace.progress <= 1) {
          const dist = trace.progress * trace.totalLength;
          const pt = getPointAtDistance(trace, dist);

          ctx.shadowColor = pulseColor;
          ctx.shadowBlur = isDark ? 10 : 5;
          ctx.fillStyle = pulseColor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const s of symbols) {
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;

          if (s.x < -60) s.x = width + 50;
          if (s.x > width + 60) s.x = -50;
          if (s.y < -30) s.y = height + 20;
          if (s.y > height + 30) s.y = -20;
        }

        ctx.save();
        ctx.font = `600 ${s.size}px 'Fira Code', 'Consolas', monospace`;
        ctx.fillStyle = s.isCyan
          ? isDark
            ? "rgba(103, 232, 249, 1)"
            : "rgba(2, 132, 199, 1)"
          : isDark
            ? "rgba(96, 165, 250, 1)"
            : "rgba(37, 99, 235, 1)";
        ctx.globalAlpha = isDark ? s.alpha : s.alpha * 0.75;
        ctx.fillText(s.text, s.x, s.y);
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    initScene();
    drawFrame();

    const handleResize = () => {
      initScene();
      if (prefersReducedMotion) {
        drawFrame();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDark]);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isDark
            ? "bg-[#060a12]"
            : "bg-gradient-to-b from-slate-50 via-sky-50/40 to-slate-100"
        }`}
      />

      <div className="absolute -top-36 -left-36 w-[560px] h-[560px] bg-blue-600/15 rounded-full blur-[140px] animate-float-slow pointer-events-none" />
      <div className="absolute top-1/3 -right-36 w-[580px] h-[580px] bg-cyan-500/10 rounded-full blur-[150px] animate-float-reverse pointer-events-none" />
      <div className="absolute -bottom-24 left-1/3 w-[520px] h-[520px] bg-sky-600/10 rounded-full blur-[130px] animate-float pointer-events-none" />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? `
              linear-gradient(to right, rgba(59, 130, 246, 0.09) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(59, 130, 246, 0.09) 1px, transparent 1px),
              linear-gradient(to right, rgba(148, 163, 184, 0.045) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(148, 163, 184, 0.045) 1px, transparent 1px)
            `
            : `
              linear-gradient(to right, rgba(37, 99, 235, 0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(37, 99, 235, 0.08) 1px, transparent 1px),
              linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)
            `,
          backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse at center, transparent 35%, rgba(4, 7, 14, 0.65) 100%)"
            : "radial-gradient(ellipse at center, transparent 40%, rgba(226, 232, 240, 0.45) 100%)",
        }}
      />

      <div
        ref={spotlightRef}
        className="absolute inset-0 transition-opacity duration-300"
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export default DynamicBackground;
