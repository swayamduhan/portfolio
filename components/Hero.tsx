"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createAutomaton, type Automaton } from "@/lib/automaton";
import { replenishIfStalled, seedHeroField } from "@/lib/heroSeed";
import { generationCounter } from "@/lib/generation";
import { ROLES } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import styles from "./Hero.module.css";

const CELL = 9;
const GAP = 2;
const PITCH = CELL + GAP;
const TICK_MS = 100;

const ROLE_HOLD_MS = 3200;
const CHAR_ANIM_MS = 180;
const STAGGER_SPAN_MS = 120;

/** Deterministic shuffle so the char order matches between server and client. */
function scatterDelays(length: number, seed: number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  let a = seed;
  for (let i = length - 1; i > 0; i--) {
    a = (a * 1664525 + 1013904223) >>> 0;
    const j = a % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const delays = new Array<number>(length);
  order.forEach((charIndex, rank) => {
    delays[charIndex] = length > 1 ? (rank / (length - 1)) * STAGGER_SPAN_MS : 0;
  });
  return delays;
}

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const autoRef = useRef<Automaton | null>(null);
  const reduced = useReducedMotion();

  const [roleIndex, setRoleIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [localTime, setLocalTime] = useState("");

  // --- Hero automaton -------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    let auto: Automaton | null = null;

    const build = () => {
      auto?.destroy();
      const rect = section.getBoundingClientRect();
      // Round up so the field bleeds past the edges rather than leaving a seam.
      const cols = Math.max(1, Math.ceil(rect.width / PITCH));
      const rows = Math.max(1, Math.ceil(rect.height / PITCH));
      auto = createAutomaton(canvas, {
        cols,
        rows,
        cellPx: CELL,
        gapPx: GAP,
        tickMs: TICK_MS,
        opacityMin: 0.04,
        opacityMax: 0.1,
        onStep: (gen) => {
          generationCounter.value = gen;
          // Cheap to check, and only every few seconds.
          // Every ~6s at 10 gen/sec - caps how long a dead field can linger.
          if (gen % 60 === 0 && auto) replenishIfStalled(auto);
        },
      });
      autoRef.current = auto;
      seedHeroField(auto);
      if (reduced) auto.redraw();
      else auto.start();
    };

    build();

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 200);
    };
    window.addEventListener("resize", onResize);

    // Don't burn frames on an automaton nobody is looking at.
    const onVisibility = () => {
      if (!autoRef.current || reduced) return;
      if (document.hidden) autoRef.current.stop();
      else autoRef.current.start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      auto?.destroy();
      autoRef.current = null;
    };
  }, [reduced]);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const auto = autoRef.current;
      const section = sectionRef.current;
      if (!auto || !section || reduced) return;
      const rect = section.getBoundingClientRect();
      const gx = Math.floor((e.clientX - rect.left) / auto.pitch);
      const gy = Math.floor((e.clientY - rect.top) / auto.pitch);
      auto.seedAt(gx, gy, 2, 0.35);
    },
    [reduced]
  );

  // --- Role cycling ---------------------------------------------------------
  useEffect(() => {
    if (reduced || ROLES.length < 2) return;
    const outMs = CHAR_ANIM_MS + STAGGER_SPAN_MS;
    let swapTimer: number;

    const interval = window.setInterval(() => {
      setLeaving(true);
      swapTimer = window.setTimeout(() => {
        setRoleIndex((i) => (i + 1) % ROLES.length);
        setLeaving(false);
      }, outMs);
    }, ROLE_HOLD_MS);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(swapTimer);
    };
  }, [reduced]);

  const role = ROLES[roleIndex];
  const delays = useMemo(() => scatterDelays(role.length, roleIndex + 1), [role, roleIndex]);

  // --- Clock ----------------------------------------------------------------
  useEffect(() => {
    const tick = () => {
      setLocalTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className={styles.hero}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.eyebrow}>Design Engineer</div>
        <h1 className={styles.name}>Swayam Duhan</h1>

        <p className={styles.role}>
          {/* Announce the role once; the per-character spans are decoration. */}
          <span className={styles.srOnly} aria-live="polite">
            {role}
          </span>
          <span key={roleIndex} aria-hidden="true">
            {role.split("").map((ch, i) => (
              <span
                key={i}
                className={`${styles.char} ${reduced ? "" : leaving ? styles.charOut : styles.charIn}`}
                style={{ "--d": `${delays[i].toFixed(0)}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
        </p>

        <div className={styles.meta}>
          <span>India · Remote</span>
          <span aria-hidden="true">·</span>
          {/* suppressHydrationWarning: the clock is client-only by nature. */}
          <span suppressHydrationWarning>{localTime ? `${localTime} IST` : "— IST"}</span>
          <span aria-hidden="true">·</span>
          <span className={styles.metaOpen}>Open to work</span>
        </div>
      </div>
    </section>
  );
}
