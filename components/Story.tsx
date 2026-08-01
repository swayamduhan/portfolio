"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAutomaton, type Automaton } from "@/lib/automaton";
import { GOSPER_GUN } from "@/lib/patterns";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Section } from "./Section";
import styles from "./Story.module.css";

const CELL = 8;
const GAP = 2;
const COLS = 60;
const ROWS = 28;
const TICK_MS = 100;

export function Story() {
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const autoRef = useRef<Automaton | null>(null);
  const reduced = useReducedMotion();

  // The canvas only exists while the section is open, so build on mount of the
  // panel rather than on mount of the section.
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const auto = createAutomaton(canvas, {
      cols: COLS,
      rows: ROWS,
      cellPx: CELL,
      gapPx: GAP,
      tickMs: TICK_MS,
      opacityMin: 0.06,
      opacityMax: 0.09,
    });
    autoRef.current = auto;
    auto.seed(GOSPER_GUN, 4, 4);

    return () => {
      auto.destroy();
      autoRef.current = null;
      setRunning(false);
    };
  }, [open]);

  const onCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const auto = autoRef.current;
    const canvas = canvasRef.current;
    if (!auto || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    // Map through the rendered box rather than the cell pitch: on narrow
    // screens the canvas is CSS-scaled below its intrinsic width, and a
    // pitch-based mapping would drift further off with every column.
    const gx = Math.floor(((e.clientX - rect.left) / rect.width) * auto.cols);
    const gy = Math.floor(((e.clientY - rect.top) / rect.height) * auto.rows);
    auto.toggleAt(gx, gy);
  }, []);

  const onPlayPause = useCallback(() => {
    const auto = autoRef.current;
    if (!auto) return;
    if (auto.isRunning()) {
      auto.stop();
      setRunning(false);
    } else {
      auto.start();
      setRunning(true);
    }
  }, []);

  const onStep = useCallback(() => autoRef.current?.stepOnce(), []);
  const onRandomize = useCallback(() => autoRef.current?.randomize(0.18), []);
  const onClear = useCallback(() => autoRef.current?.clear(), []);
  const onGliderGun = useCallback(() => {
    const auto = autoRef.current;
    if (!auto) return;
    auto.clear();
    auto.seed(GOSPER_GUN, 4, 4);
  }, []);

  return (
    <Section label="Story">
      <button
        type="button"
        className={styles.cta}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="story-panel"
      >
        The story behind this portfolio
        <span
          className={`${styles.arrow} ${open ? styles.arrowOpen : ""}`}
          aria-hidden="true"
        >
          ↓
        </span>
      </button>

      {open && (
        <div id="story-panel" className={styles.body}>
          <p className={styles.p}>
            Conway&rsquo;s Game of Life is a grid of cells that live or die by three
            rules: a living cell with two or three neighbors survives, a dead cell with
            exactly three neighbors is born, everything else dies. No player moves
            anything after the first seed — the whole site&rsquo;s texture is downstream
            of that one rule set.
          </p>
          <p className={styles.pMuted}>
            It felt like the right metaphor for a portfolio: simple local rules, no one
            steering, and the shape of things emerges anyway. The grid below is live —
            click cells, or use the controls.
          </p>

          <div className={styles.canvasWrap}>
            <canvas
              ref={canvasRef}
              className={styles.canvas}
              onClick={onCanvasClick}
              aria-label="Interactive Game of Life grid. Click a cell to toggle it."
            />
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              className={running ? styles.btnActive : styles.btn}
              onClick={onPlayPause}
            >
              {running ? "PAUSE" : "PLAY"}
            </button>
            <button type="button" className={styles.btn} onClick={onStep}>
              STEP
            </button>
            <button type="button" className={styles.btn} onClick={onRandomize}>
              RANDOMIZE
            </button>
            <button type="button" className={styles.btn} onClick={onGliderGun}>
              GLIDER GUN
            </button>
            <button type="button" className={styles.btn} onClick={onClear}>
              CLEAR
            </button>
          </div>

          {reduced && (
            <p className={styles.hint}>
              MOTION REDUCED — USE STEP TO ADVANCE GENERATIONS
            </p>
          )}
        </div>
      )}
    </Section>
  );
}
