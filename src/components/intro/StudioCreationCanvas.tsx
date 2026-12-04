import { useEffect, useRef } from "react";

export interface IntroMilestone {
  captionIdx: number;
  isFinale: boolean;
  showEnter: boolean;
  glitchActive: boolean;
}

interface StudioCreationCanvasProps {
  exiting: boolean;
  isDarkTarget?: boolean;
  reducedMotion?: boolean;
  onPhaseChange?: (t: number) => void;
  onMilestoneChange?: (milestone: IntroMilestone) => void;
}

interface NetworkNode {
  x: number;
  y: number;
  z: number;
  label?: string;
}

const CONSTELLATION_LABELS = [
  "BUNPO",
  "TANGO",
  "DOKKAI",
  "CHOUKAI",
  "KANJI",
  "JLPT N5",
];

function easeInOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

export function StudioCreationCanvas({
  exiting,
  isDarkTarget = true,
  reducedMotion = false,
  onPhaseChange,
  onMilestoneChange,
}: StudioCreationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exitingRef = useRef(exiting);
  const exitStartedAtRef = useRef<number | null>(null);
  if (exiting && exitStartedAtRef.current === null) {
    exitStartedAtRef.current = performance.now();
  } else if (!exiting && exitStartedAtRef.current !== null) {
    exitStartedAtRef.current = null;
  }
  exitingRef.current = exiting;

  const isDarkTargetRef = useRef(isDarkTarget);
  isDarkTargetRef.current = isDarkTarget;

  const onPhaseRef = useRef(onPhaseChange);
  onPhaseRef.current = onPhaseChange;

  const onMilestoneRef = useRef(onMilestoneChange);
  onMilestoneRef.current = onMilestoneChange;

  const triggerExitLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (exiting && reducedMotion) {
      triggerExitLoopRef.current?.();
    }
  }, [exiting, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const makeOrbSprite = (core: string, mid: string, edge: string) => {
      const s = document.createElement("canvas");
      s.width = 64;
      s.height = 64;
      const gctx = s.getContext("2d");
      if (gctx) {
        const g = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, core);
        g.addColorStop(0.16, mid);
        g.addColorStop(0.55, edge);
        g.addColorStop(1, "rgba(18, 7, 2, 0)");
        gctx.fillStyle = g;
        gctx.fillRect(0, 0, 64, 64);
      }
      return s;
    };

    const crispWhiteOrb = makeOrbSprite(
      "rgba(255, 255, 255, 1)",
      "rgba(255, 240, 222, 0.86)",
      "rgba(218, 144, 82, 0.16)"
    );
    const warmAmberOrb = makeOrbSprite(
      "rgba(255, 245, 230, 0.88)",
      "rgba(230, 170, 114, 0.42)",
      "rgba(155, 76, 30, 0.09)"
    );

    let w = 0;
    let h = 0;
    let dpr = 1;
    const bgCanvas = document.createElement("canvas");
    const bgCtx = bgCanvas.getContext("2d");

    const rebuildBackdrop = () => {
      if (!bgCtx || w <= 0 || h <= 0) return;
      bgCanvas.width = Math.max(1, Math.round(w));
      bgCanvas.height = Math.max(1, Math.round(h));
      const horizonY = h * 0.625;

      const skyGrad = bgCtx.createRadialGradient(
        w * 0.5,
        h * 0.16,
        w * 0.04,
        w * 0.5,
        h * 0.4,
        Math.max(w, h) * 0.86
      );
      skyGrad.addColorStop(0, "#4B240E");
      skyGrad.addColorStop(0.38, "#341708");
      skyGrad.addColorStop(0.74, "#1C0B03");
      skyGrad.addColorStop(1, "#0B0401");
      bgCtx.fillStyle = skyGrad;
      bgCtx.fillRect(0, 0, w, h);

      const floorGrad = bgCtx.createLinearGradient(0, horizonY - 12, 0, h);
      floorGrad.addColorStop(0, "rgba(28, 12, 4, 0.18)");
      floorGrad.addColorStop(0.12, "rgba(12, 5, 2, 0.91)");
      floorGrad.addColorStop(1, "#030100");
      bgCtx.fillStyle = floorGrad;
      bgCtx.fillRect(0, horizonY - 12, w, h - horizonY + 12);

      const horizonGlow = bgCtx.createRadialGradient(
        w * 0.5,
        horizonY,
        10,
        w * 0.5,
        horizonY,
        w * 0.65
      );
      horizonGlow.addColorStop(0, "rgba(176, 94, 40, 0.14)");
      horizonGlow.addColorStop(0.55, "rgba(104, 48, 18, 0.06)");
      horizonGlow.addColorStop(1, "rgba(16, 7, 2, 0)");
      bgCtx.fillStyle = horizonGlow;
      bgCtx.fillRect(0, horizonY - 110, w, 220);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(320, window.innerWidth);
      h = Math.max(240, window.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      rebuildBackdrop();
    };

    resize();
    window.addEventListener("resize", resize);

    // Warm glossy floor bokeh specks (video 00:00-00:21)
    const bokehParticles = Array.from({ length: 112 }, (_, i) => ({
      x: ((i * 73) % 100) / 100 + (i % 7) * 0.008,
      y: ((i * 37) % 100) / 100,
      r: 0.85 + (i % 6) * 0.52,
      alpha: 0.12 + (i % 5) * 0.055,
      speed: 0.005 + (i % 4) * 0.003,
      phase: i * 0.63,
    }));

    // 9 fountain-loop ribbons (video 00:05-00:08)
    const ribbons = Array.from({ length: 9 }, (_, i) => {
      const spreadIdx = i - 4;
      return {
        arcLift: -0.26 + (i % 5) * 0.092 + spreadIdx * 0.015,
        loopBack: -0.078 - (i % 3) * 0.032,
        yEnd: spreadIdx * 0.02,
        waveAmp: 0.016 + (i % 3) * 0.011,
        wavePhase: i * 0.56,
        speedScale: 0.88 + (i % 3) * 0.08,
        bright: i % 2 === 0,
      };
    });

    // 3D geometric wireframe lattice nodes (video 00:09-00:13)
    const nodes: NetworkNode[] = [
      { x: 0.14, y: -0.28, z: 0.55, label: CONSTELLATION_LABELS[0] },
      { x: -0.34, y: -0.18, z: 0.42, label: CONSTELLATION_LABELS[1] },
      { x: 0.44, y: 0.06, z: 0.48, label: CONSTELLATION_LABELS[2] },
      { x: -0.12, y: 0.28, z: 0.38, label: CONSTELLATION_LABELS[3] },
      { x: 0.28, y: -0.05, z: 0.34, label: CONSTELLATION_LABELS[4] },
      { x: -0.46, y: 0.12, z: 0.52, label: CONSTELLATION_LABELS[5] },
      { x: 0.02, y: -0.08, z: 0.45 },
      { x: -0.22, y: -0.32, z: 0.62 },
      { x: 0.52, y: -0.22, z: 0.68 },
      { x: 0.36, y: 0.26, z: 0.58 },
      { x: -0.58, y: -0.08, z: 0.72 },
      { x: -0.04, y: 0.42, z: 0.66 },
      { x: 0.22, y: -0.42, z: 0.74 },
      { x: -0.32, y: 0.34, z: 0.7 },
      { x: 0.62, y: 0.16, z: 0.8 },
      { x: -0.18, y: 0.04, z: 0.31 },
      { x: 0.12, y: 0.18, z: 0.41 },
      { x: 0.48, y: -0.34, z: 0.54 },
      { x: -0.48, y: -0.3, z: 0.58 },
      { x: 0.06, y: -0.36, z: 0.48 },
    ];

    const edges: Array<[number, number]> = [
      [0, 6], [6, 1], [6, 4], [4, 2], [2, 9], [9, 3], [3, 5], [5, 1],
      [1, 15], [15, 6], [15, 3], [15, 16], [16, 4], [16, 9], [16, 2],
      [0, 7], [7, 1], [7, 18], [18, 10], [10, 5], [5, 13], [13, 3],
      [3, 11], [11, 9], [9, 14], [14, 2], [2, 8], [8, 17], [17, 0],
      [0, 12], [12, 19], [19, 7], [4, 8], [6, 19], [1, 10], [16, 11],
      [0, 4], [15, 5], [2, 17],
    ];

    // Speed beams (video 00:13-00:15)
    const speedStreaks = [
      { y0: 0.42, y1: 0.42, thickness: 4.2, speed: 1.48, delay: 0.0 },
      { y0: 0.52, y1: 0.52, thickness: 2.8, speed: 1.36, delay: 0.12 },
      { y0: 0.25, y1: 0.25, thickness: 3.0, speed: 1.62, delay: 0.24 },
      { y0: 0.16, y1: 0.22, thickness: 2.0, speed: 1.72, delay: 0.36 },
      { y0: 0.04, y1: 0.34, thickness: 4.6, speed: 1.44, delay: 0.54 },
      { y0: 0.60, y1: 0.48, thickness: 2.2, speed: 1.54, delay: 0.68 },
    ];

    // Vertical descending hairlines with pinpoint tips (video 00:15-00:18)
    const verticalBeams = Array.from({ length: 18 }, (_, i) => ({
      xNorm: 0.04 + (i / 17) * 0.92 + (i % 2 === 0 ? -0.01 : 0.01),
      delay: (i % 6) * 0.08,
      stopY: 0.52 + (i % 5) * 0.068,
      opacity: 0.42 + (i % 3) * 0.2,
    }));

    // Liquid outline swirl arcs right before NIHONGO forms (video 00:16)
    const morphWisps = Array.from({ length: 16 }, (_, i) => ({
      cx: 0.31 + (i / 15) * 0.38,
      cy: 0.49 + ((i % 3) - 1) * 0.025,
      rx: 0.022 + (i % 3) * 0.012,
      ry: 0.032 + (i % 2) * 0.016,
      phase: i * 0.82,
      dir: i % 2 === 0 ? 1 : -1,
    }));

    const startTime = performance.now();
    let lastReportTime = -1;
    let lastMilestoneKey = "";
    let rafId = 0;

    // Gentle gliding comet curve matching frames 00:00-00:04
    const cometPos = (progress: number) => {
      const px = -0.02 + progress * 0.62;
      const arc = Math.sin(progress * Math.PI * 0.9) * 0.115;
      const py = 0.55 - progress * 0.04 - arc;
      return { x: px * w, y: py * h };
    };

    // Crisp 4-point optical lens-flare glint
    const drawStarGlint = (x: number, y: number, armX: number, armY: number, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const gH = ctx.createLinearGradient(x - armX, y, x + armX, y);
      gH.addColorStop(0, "rgba(255,250,242,0)");
      gH.addColorStop(0.5, "rgba(255,253,248,0.96)");
      gH.addColorStop(1, "rgba(255,250,242,0)");
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = gH;
      ctx.beginPath();
      ctx.moveTo(x - armX, y);
      ctx.lineTo(x + armX, y);
      ctx.stroke();

      const gV = ctx.createLinearGradient(x, y - armY, x, y + armY);
      gV.addColorStop(0, "rgba(255,250,242,0)");
      gV.addColorStop(0.5, "rgba(255,253,248,0.85)");
      gV.addColorStop(1, "rgba(255,250,242,0)");
      ctx.lineWidth = 0.95;
      ctx.strokeStyle = gV;
      ctx.beginPath();
      ctx.moveTo(x, y - armY);
      ctx.lineTo(x, y + armY);
      ctx.stroke();
      ctx.restore();
    };

    const drawFrame = (now: number) => {
      const exitElapsed =
        exitingRef.current && exitStartedAtRef.current !== null
          ? Math.max(0, (now - exitStartedAtRef.current) / 1000)
          : 0;
      const exitProg = exitingRef.current
        ? Math.min(1, exitElapsed / 1.02)
        : 0;
      const sceneFadeOut = exitingRef.current
        ? Math.max(0, Math.pow(1 - exitProg, 1.35))
        : 1;
      const backdropFadeOut = exitingRef.current
        ? Math.max(0, 1 - exitProg * 7.2)
        : 1;

      const t = reducedMotion ? 19.5 : (now - startTime) / 1000;

      if (!exitingRef.current && onMilestoneRef.current) {
        let captionIdx = -1;
        if (t >= 0.15 && t <= 2.65) captionIdx = 0;
        else if (t >= 2.68 && t <= 5.15) captionIdx = 1;
        else if (t >= 5.18 && t <= 8.95) captionIdx = 2;
        else if (t >= 9.0 && t <= 12.95) captionIdx = 3;
        else if (t >= 13.0 && t <= 15.05) captionIdx = 4;

        const isFinale = reducedMotion || t >= 15.35;
        const showEnter = reducedMotion || t >= 16.25;
        const glitchActive = !reducedMotion && t >= 18.15;
        const milestoneKey = `${captionIdx}:${isFinale ? 1 : 0}:${showEnter ? 1 : 0}:${glitchActive ? 1 : 0}`;
        if (milestoneKey !== lastMilestoneKey) {
          lastMilestoneKey = milestoneKey;
          onMilestoneRef.current({ captionIdx, isFinale, showEnter, glitchActive });
        }
      }

      if (!exitingRef.current && onPhaseRef.current && Math.abs(t - lastReportTime) > 0.035) {
        lastReportTime = t;
        onPhaseRef.current(t);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const horizonY = h * 0.625;

      // 1. Warm Chestnut-Bronze Studio Sky & Dark Mirror Floor (cached offscreen)
      if (backdropFadeOut > 0.005) {
        ctx.save();
        ctx.globalAlpha = backdropFadeOut;
        ctx.drawImage(bgCanvas, 0, 0, w, h);
        ctx.restore();
      }

      // 2. Bokeh Stardust across reflective floor + faint upper motes
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < bokehParticles.length; i++) {
        const b = bokehParticles[i];
        const bx = ((b.x + t * b.speed * 0.25) % 1) * w;
        const isFloor = i < 88;
        const by = isFloor
          ? horizonY + 4 + b.y * (h - horizonY - 4)
          : b.y * 0.6 * h;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.35 + b.phase);
        const alpha = b.alpha * twinkle * (isFloor ? 0.95 : 0.34);
        const size = b.r * (isFloor ? 1.35 + b.y * 2.15 : 1.0);
        ctx.globalAlpha = alpha * sceneFadeOut;
        ctx.drawImage(
          i % 3 === 0 ? crispWhiteOrb : warmAmberOrb,
          bx - size * 2,
          by - size * 2,
          size * 4,
          size * 4
        );
      }
      ctx.restore();

      // 3. PHASE 1 & 2 (0.0s - 5.1s): Single Comet Trail & Year ("IT STARTED WITH AN IDEA" -> "A SIMPLE THOUGHT")
      if (t < 5.3) {
        const phaseProg = easeInOutCubic(t / 4.85);
        const fadeOut = t > 4.6 ? Math.max(0, 1 - (t - 4.6) / 0.7) : 1;
        const fadeIn = Math.min(1, t / 0.35);
        const alpha = fadeIn * fadeOut;

        const steps = 68;
        const tailSpan = 0.44;
        const headP = Math.min(0.92, 0.1 + phaseProg * 0.82);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let pass = 0; pass < 2; pass++) {
          const isRef = pass === 1;
          ctx.lineWidth = isRef ? 1.25 : 1.65;
          for (let k = 0; k < steps; k++) {
            const f1 = k / steps;
            const f2 = (k + 1) / steps;
            const p1 = Math.max(0, headP - (1 - f1) * tailSpan);
            const p2 = Math.max(0, headP - (1 - f2) * tailSpan);
            const pt1 = cometPos(p1);
            const pt2 = cometPos(p2);
            const y1 = isRef ? horizonY + (horizonY - pt1.y) * 0.54 + 14 : pt1.y;
            const y2 = isRef ? horizonY + (horizonY - pt2.y) * 0.54 + 14 : pt2.y;
            const segAlpha = Math.pow(f2, 2.0) * alpha * (isRef ? 0.15 : 0.92);
            ctx.strokeStyle = `rgba(255, 249, 240, ${segAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pt1.x, y1);
            ctx.lineTo(pt2.x, y2);
            ctx.stroke();
          }
        }

        const head = cometPos(headP);
        const headRefY = horizonY + (horizonY - head.y) * 0.54 + 14;

        ctx.globalAlpha = alpha * sceneFadeOut;
        ctx.drawImage(crispWhiteOrb, head.x - 24, head.y - 24, 48, 48);
        drawStarGlint(head.x, head.y, 26, 14, alpha * sceneFadeOut * 0.85);
        ctx.globalAlpha = alpha * sceneFadeOut * 0.24;
        ctx.drawImage(warmAmberOrb, head.x - 18, headRefY - 10, 36, 20);

        ctx.globalAlpha = alpha * sceneFadeOut * 0.88;
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = "#FFF7EB";
        ctx.textAlign = "center";
        const yearVal = Math.round(1996 + phaseProg * 15);
        ctx.fillText(String(yearVal), head.x, head.y - 13);

        ctx.restore();
      }

      // 4. PHASE 3 (4.8s - 9.4s): Fountain Loop Burst -> 9 Streaming Ribbons -> Connecting Wave into Cluster (video 00:05-00:09)
      if (t >= 4.8 && t < 9.5) {
        const localT = t - 4.8;
        const burstProg = easeOutCubic(Math.min(1, localT / 1.45));
        const reachProg = easeOutCubic(Math.min(1, localT / 3.0));
        const fadeOut = t > 8.6 ? Math.max(0, 1 - (t - 8.6) / 0.9) : 1;
        const fadeIn = Math.min(1, localT / 0.35);
        const alpha = fadeIn * fadeOut;

        const originX = w * 0.25;
        const originY = h * 0.44;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
          const rb = ribbons[rIdx];
          const reach = Math.min(1, reachProg * rb.speedScale);
          const steps = 48;
          const tailStart = Math.max(0, reach - 0.62);

          const samplePoint = (u: number) => {
            const loopFactor = Math.sin(u * Math.PI) * (1 - u);
            const px =
              originX +
              u * w * 0.64 +
              loopFactor * w * rb.loopBack * burstProg;
            const archY =
              Math.sin(u * Math.PI * 1.15) * rb.arcLift * h * (1 - u * 0.5);
            const streamY =
              u * rb.yEnd * h +
              Math.sin(u * 2.4 * Math.PI + rb.wavePhase + localT * 1.1) *
                rb.waveAmp *
                h *
                u;
            return { x: px, y: originY + archY + streamY };
          };

          const tip = samplePoint(reach);

          // Silky outer glow pass
          ctx.lineWidth = rb.bright ? 4.4 : 2.8;
          ctx.beginPath();
          for (let k = 0; k <= 24; k++) {
            const u = tailStart + (reach - tailStart) * (k / 24);
            const pt = samplePoint(u);
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = `rgba(246, 198, 146, ${(alpha * sceneFadeOut * 0.16).toFixed(3)})`;
          ctx.stroke();

          ctx.lineWidth = rb.bright ? 1.8 : 1.15;
          for (let k = 0; k < steps; k++) {
            const f1 = k / steps;
            const f2 = (k + 1) / steps;
            const u1 = tailStart + (reach - tailStart) * f1;
            const u2 = tailStart + (reach - tailStart) * f2;
            const p1 = samplePoint(u1);
            const p2 = samplePoint(u2);
            const segAlpha =
              Math.pow(f2, 1.35) * alpha * sceneFadeOut * (rb.bright ? 0.88 : 0.58);
            ctx.strokeStyle = rb.bright
              ? `rgba(255, 251, 245, ${segAlpha.toFixed(3)})`
              : `rgba(246, 214, 178, ${segAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();

            if (k % 2 === 0) {
              const ry1 = horizonY + (horizonY - p1.y) * 0.45 + 14;
              const ry2 = horizonY + (horizonY - p2.y) * 0.45 + 14;
              ctx.strokeStyle = `rgba(235, 178, 125, ${(segAlpha * 0.16).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, ry1);
              ctx.lineTo(p2.x, ry2);
              ctx.stroke();
            }
          }

          ctx.globalAlpha = alpha * sceneFadeOut * 0.96;
          ctx.drawImage(crispWhiteOrb, tip.x - 16, tip.y - 16, 32, 32);
          if (rb.bright) {
            drawStarGlint(tip.x, tip.y, 16, 10, alpha * sceneFadeOut * 0.72);
          }
        }

        // Single bridging wave at 00:08-00:09 connecting ribbons to the right-side wireframe cluster
        if (localT > 2.65) {
          const bridgeP = easeInOutCubic((localT - 2.65) / 1.45);
          ctx.lineWidth = 2.0;
          ctx.strokeStyle = `rgba(255, 249, 240, ${(alpha * 0.82).toFixed(3)})`;
          ctx.beginPath();
          const bSteps = 36;
          for (let k = 0; k <= bSteps; k++) {
            const u = (k / bSteps) * bridgeP;
            const bx = u * w * 0.78;
            const by = h * 0.43 + Math.sin(u * Math.PI * 2.2) * h * 0.035;
            if (k === 0) ctx.moveTo(bx, by);
            else ctx.lineTo(bx, by);
          }
          ctx.stroke();
        }

        ctx.restore();
      }

      // 5. PHASE 4 (8.5s - 13.4s): Right-Side Wireframe -> 3D Zoom Through Laser Lattice ("AND WENT VIRAL", video 00:09-00:13)
      if (t >= 8.5 && t < 13.55) {
        const localT = t - 8.5;
        const fadeIn = Math.min(1, localT / 0.55);
        const fadeOut = t > 12.65 ? Math.max(0, 1 - (t - 12.65) / 0.9) : 1;
        const alpha = fadeIn * fadeOut;

        const zoomProg = easeInOutCubic(Math.max(0, (localT - 0.65) / 3.8));
        const zoom = 0.36 + zoomProg * 1.62;
        const centerX = w * (0.78 - zoomProg * 0.28);
        const centerY = h * (0.43 - zoomProg * 0.02);

        const projected = nodes.map((n, i) => {
          const driftX = n.x + Math.sin(localT * 0.65 + i) * 0.014;
          const driftY = n.y + Math.cos(localT * 0.6 + i * 1.2) * 0.014;
          const depthScale = zoom / Math.max(0.24, n.z);
          return {
            x: centerX + driftX * w * 0.34 * depthScale,
            y: centerY + driftY * h * 0.34 * depthScale,
            depth: depthScale,
            label: n.label,
          };
        });

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let e = 0; e < edges.length; e++) {
          const [aIdx, bIdx] = edges[e];
          const a = projected[aIdx];
          const b = projected[bIdx];
          const reveal = Math.min(1, Math.max(0, localT * 1.9 - e * 0.025));
          if (reveal <= 0) continue;

          const ex = a.x + (b.x - a.x) * reveal;
          const ey = a.y + (b.y - a.y) * reveal;
          const edgeAlpha = alpha * Math.min(0.88, 0.28 + reveal * 0.58);

          ctx.lineWidth = e % 4 === 0 ? 2.4 : 1.2;
          ctx.strokeStyle =
            e % 3 === 0
              ? `rgba(255, 252, 246, ${edgeAlpha.toFixed(3)})`
              : `rgba(246, 214, 178, ${(edgeAlpha * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          if (e % 4 === 0) {
            const ry1 = horizonY + (horizonY - a.y) * 0.35 + 14;
            const ry2 = horizonY + (horizonY - ey) * 0.35 + 14;
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(235, 178, 125, ${(edgeAlpha * 0.14).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, ry1);
            ctx.lineTo(ex, ry2);
            ctx.stroke();
          }
        }

        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          const sz = Math.min(78, Math.max(22, 24 * p.depth));
          ctx.globalAlpha = alpha * sceneFadeOut * 0.96;
          ctx.drawImage(
            i % 2 === 0 ? crispWhiteOrb : warmAmberOrb,
            p.x - sz * 0.5,
            p.y - sz * 0.5,
            sz,
            sz
          );
          if (i % 3 === 0 || p.depth > 1.35) {
            drawStarGlint(
              p.x,
              p.y,
              sz * 0.65,
              sz * 0.36,
              alpha * sceneFadeOut * 0.78
            );
          }

          if (p.label && localT > 1.0 && localT < 4.0) {
            ctx.globalAlpha = alpha * sceneFadeOut * 0.62;
            ctx.font = '600 9px "IBM Plex Mono", monospace';
            ctx.fillStyle = "#FBE6CE";
            ctx.textAlign = "left";
            ctx.fillText(p.label, p.x + 12, p.y - 6);
          }
        }

        ctx.restore();
      }

      // 6. PHASE 5 (12.8s - 15.1s): Wide Horizontal & Diagonal Speed Streaks ("ALL OVER THE WEB", video 00:13-00:15)
      if (t >= 12.8 && t < 15.25) {
        const localT = t - 12.8;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = 0; i < speedStreaks.length; i++) {
          const st = speedStreaks[i];
          const lt = localT - st.delay;
          if (lt <= 0) continue;
          const p = Math.min(1.5, lt * st.speed);
          const x2 = Math.min(w * 1.2, p * w * 1.1);
          const x1 = Math.max(-w * 0.2, x2 - w * 0.72);
          const yA = st.y0 * h;
          const yB = st.y1 * h;
          const fade =
            Math.max(0, 1 - Math.max(0, p - 0.95) * 2.1) * sceneFadeOut;

          const grad = ctx.createLinearGradient(x1, yA, x2, yB);
          grad.addColorStop(0, "rgba(255, 248, 238, 0)");
          grad.addColorStop(0.55, `rgba(255, 240, 220, ${(0.78 * fade).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${(0.96 * fade).toFixed(3)})`);
          ctx.lineWidth = st.thickness;
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x1, yA);
          ctx.lineTo(x2, yB);
          ctx.stroke();

          ctx.globalAlpha = fade * 0.9;
          ctx.drawImage(crispWhiteOrb, x2 - 18, yB - 18, 36, 36);
        }

        ctx.restore();
      }

      // 7. PHASE 6 (14.7s+): Vertical Light Rays Dropping -> Liquid Swirl Arcs -> NIHONGO Reveal (video 00:15-00:21+)
      if (t >= 14.7) {
        const localT = t - 14.7;
        // Rays drop in (0..1.2s), hold briefly, then retract smoothly upward (2.2s..3.6s) just like video 00:15 -> 00:18
        const retract = localT > 2.1 ? Math.min(1, (localT - 2.1) / 1.45) : 0;
        const beamLife = 1 - retract;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        if (beamLife > 0.01) {
          for (let i = 0; i < verticalBeams.length; i++) {
            const bm = verticalBeams[i];
            const bt = Math.max(0, localT - bm.delay);
            if (bt <= 0) continue;
            const dropProg = easeOutCubic(Math.min(1, bt / 0.78));
            const x = bm.xNorm * w;
            const endY = bm.stopY * h * dropProg * (1 - retract * 0.85);

            const grad = ctx.createLinearGradient(x, 0, x, endY);
            grad.addColorStop(0, "rgba(246, 214, 178, 0)");
            grad.addColorStop(
              0.42,
              `rgba(253, 232, 206, ${(0.34 * bm.opacity * beamLife).toFixed(3)})`
            );
            grad.addColorStop(
              1,
              `rgba(255, 255, 255, ${(0.85 * bm.opacity * beamLife).toFixed(3)})`
            );

            ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.95;
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, endY);
            ctx.stroke();

            ctx.globalAlpha = bm.opacity * beamLife * sceneFadeOut;
            ctx.drawImage(crispWhiteOrb, x - 12, endY - 12, 24, 24);
            drawStarGlint(x, endY, 10, 6, bm.opacity * beamLife * sceneFadeOut * 0.6);

            const refY = horizonY + (horizonY - endY) * 0.42 + 12;
            ctx.globalAlpha = bm.opacity * beamLife * sceneFadeOut * 0.22;
            ctx.drawImage(warmAmberOrb, x - 12, refY - 6, 24, 12);
          }
        }

        // Liquid luminous arcs curling in center before NIHONGO snaps in (video 00:16)
        if (localT >= 0.45 && localT <= 2.05) {
          const wispAlpha =
            Math.sin(((localT - 0.45) / 1.6) * Math.PI) * 0.92 * sceneFadeOut;
          for (let i = 0; i < morphWisps.length; i++) {
            const mw = morphWisps[i];
            const startAng = mw.phase + localT * 3.1 * mw.dir;
            const endAng = startAng + Math.PI * 0.95;
            ctx.lineWidth = 1.75;
            ctx.strokeStyle = `rgba(255, 250, 242, ${wispAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(
              mw.cx * w,
              mw.cy * h,
              mw.rx * w,
              mw.ry * h,
              0,
              startAng,
              endAng
            );
            ctx.stroke();
          }
        }

        // Warm soft studio glow behind NIHONGO finale
        const bloomAlpha = easeOutCubic(
          Math.min(1, Math.max(0, localT - 0.7) / 1.25)
        );
        if (bloomAlpha > 0) {
          const pulse = 0.9 + 0.1 * Math.sin(t * 1.15);
          const halo = ctx.createRadialGradient(
            w * 0.5,
            h * 0.48,
            10,
            w * 0.5,
            h * 0.48,
            Math.min(w, h) * 0.42
          );
          halo.addColorStop(
            0,
            `rgba(246, 198, 146, ${(0.18 * bloomAlpha * pulse * sceneFadeOut).toFixed(3)})`
          );
          halo.addColorStop(
            0.55,
            `rgba(148, 72, 28, ${(0.09 * bloomAlpha * pulse * sceneFadeOut).toFixed(3)})`
          );
          halo.addColorStop(1, "rgba(16, 7, 2, 0)");
          ctx.globalAlpha = 1;
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, w, h);

          // Ultra-slow soft atmospheric light scanline synced with slow glitch phase (t > 18.0)
          if (!reducedMotion && t > 18.0 && !exitingRef.current) {
            const cyc = (t * 0.11) % 1;
            if (cyc > 0.72 && cyc < 0.92) {
              const gAlpha = Math.sin(((cyc - 0.72) / 0.2) * Math.PI) * 0.14;
              const scanY = h * (0.44 + ((Math.floor(t * 0.5) % 4) * 0.022));
              const scanGrad = ctx.createLinearGradient(w * 0.22, scanY, w * 0.78, scanY);
              scanGrad.addColorStop(0, "rgba(255, 248, 238, 0)");
              scanGrad.addColorStop(0.5, `rgba(255, 248, 238, ${gAlpha.toFixed(3)})`);
              scanGrad.addColorStop(1, "rgba(255, 248, 238, 0)");
              ctx.lineWidth = 1.2;
              ctx.strokeStyle = scanGrad;
              ctx.beginPath();
              ctx.moveTo(w * 0.22, scanY);
              ctx.lineTo(w * 0.78, scanY);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      }

      // 8. CINEMATIC ENTER PORTAL: Radial Warp Streaks + Expanding Twin Shockwave Rings
      if (exitingRef.current && exitProg > 0 && exitProg < 1) {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxRad = Math.hypot(w, h) * 0.72;
        const bell = Math.sin(exitProg * Math.PI);
        const burstEase = easeOutCubic(exitProg);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Expanding central portal glow
        const coreRad = 40 + burstEase * maxRad * 0.52;
        const softBloom = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreRad);
        softBloom.addColorStop(
          0,
          isDarkTargetRef.current
            ? `rgba(233, 213, 255, ${(0.42 * bell).toFixed(3)})`
            : `rgba(255, 252, 246, ${(0.58 * bell).toFixed(3)})`
        );
        softBloom.addColorStop(
          0.35,
          isDarkTargetRef.current
            ? `rgba(167, 139, 250, ${(0.22 * bell).toFixed(3)})`
            : `rgba(246, 198, 146, ${(0.24 * bell).toFixed(3)})`
        );
        softBloom.addColorStop(1, "rgba(16, 0, 43, 0)");
        ctx.fillStyle = softBloom;
        ctx.fillRect(0, 0, w, h);

        // Twin expanding luminous portal rings
        const ring1R = 18 + burstEase * maxRad * 1.08;
        const ring2R = 10 + easeInOutCubic(Math.max(0, exitProg - 0.08) / 0.92) * maxRad * 0.95;
        const ringColor = isDarkTargetRef.current ? "216, 180, 254" : "255, 238, 210";

        ctx.lineWidth = Math.max(1, 3.2 * (1 - exitProg));
        ctx.strokeStyle = `rgba(${ringColor}, ${(0.72 * bell).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, ring1R, 0, Math.PI * 2);
        ctx.stroke();

        if (exitProg > 0.08) {
          ctx.lineWidth = Math.max(0.8, 1.8 * (1 - exitProg));
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.48 * bell).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, ring2R, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 32 radial warp streaks accelerating outward from center
        const streakCount = 32;
        for (let i = 0; i < streakCount; i++) {
          const ang = (i / streakCount) * Math.PI * 2 + (i % 3) * 0.04;
          const speedMult = 0.72 + (i % 5) * 0.14;
          const innerD = 24 + burstEase * maxRad * 0.56 * speedMult;
          const tailLen = (26 + (i % 4) * 18) * (0.4 + bell * 1.15);
          const outerD = innerD + tailLen;
          const x1 = cx + Math.cos(ang) * innerD;
          const y1 = cy + Math.sin(ang) * innerD;
          const x2 = cx + Math.cos(ang) * outerD;
          const y2 = cy + Math.sin(ang) * outerD;

          const sg = ctx.createLinearGradient(x1, y1, x2, y2);
          sg.addColorStop(0, "rgba(255, 255, 255, 0)");
          sg.addColorStop(1, `rgba(${ringColor}, ${(0.68 * bell).toFixed(3)})`);
          ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.05;
          ctx.strokeStyle = sg;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          if (i % 2 === 0) {
            ctx.globalAlpha = 0.45 * bell;
            ctx.drawImage(crispWhiteOrb, x2 - 7, y2 - 7, 14, 14);
          }
        }

        ctx.restore();
      }

      ctx.restore();

      if (!reducedMotion || (exitingRef.current && exitProg < 1)) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    triggerExitLoopRef.current = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    };

    if (reducedMotion && !exitingRef.current) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      triggerExitLoopRef.current = null;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
