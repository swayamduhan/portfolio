"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAutomaton, type Automaton } from "@/lib/automaton";
import {
  DEFAULT_DEMO,
  DEMOS,
  PLAYGROUND_COLS as COLS,
  PLAYGROUND_ROWS as ROWS,
  type Demo,
} from "@/lib/demos";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Section } from "./Section";
import styles from "./Story.module.css";

// 85x40 at pitch 7 lands on 595x280 - the demo alignments depend on this grid.
const CELL = 6;
const GAP = 1;
const TICK_MS = 100;

export function Story() {
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [demo, setDemo] = useState<Demo | null>(DEFAULT_DEMO);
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
    DEFAULT_DEMO.build(auto);
    setDemo(DEFAULT_DEMO);
    if (!reduced) {
      auto.start();
      setRunning(true);
    }

    return () => {
      auto.destroy();
      autoRef.current = null;
      setRunning(false);
    };
    // `reduced` is read once at build time; re-running on its change would
    // restart the panel mid-interaction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setDemo(null);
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

  // Hand-editing the grid means you are no longer watching a named demo.
  const onRandomize = useCallback(() => {
    autoRef.current?.randomize(0.18);
    setDemo(null);
  }, []);

  const onClear = useCallback(() => {
    autoRef.current?.clear();
    setDemo(null);
  }, []);

  const onPickDemo = useCallback(
    (next: Demo) => {
      const auto = autoRef.current;
      if (!auto) return;
      next.build(auto);
      setDemo(next);
      if (reduced) {
        auto.redraw();
      } else if (!auto.isRunning()) {
        auto.start();
        setRunning(true);
      }
    },
    [reduced]
  );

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
            I&rsquo;ve always loved Conway&rsquo;s Game of Life—not just the name, but the idea itself. It&rsquo;s a simple cellular automaton: every cell follows just a few local rules based on its neighbors, living, dying, or being born each generation. That&rsquo;s it. No master controller, no hidden intelligence. Yet somehow, those tiny rules create astonishingly complex, almost lifelike patterns. It&rsquo;s wild how something that feels so alive can emerge from an algorithm this simple.
          </p>

          <p className={styles.pMuted}>
            I like to think life works a bit like that too. You don&rsquo;t need hundreds of rules&mdash;just a handful of good principles, followed consistently, and remarkable things start to emerge over time. Alright, enough philosophy. It also makes for a pretty cool abstract background, doesn&rsquo;t it? Click the cells, play around, and see what grows. I added a few cool things you'd love to see.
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
            <button type="button" className={styles.btn} onClick={onClear}>
              CLEAR
            </button>
          </div>

          <div className={styles.demos}>
            <span className={styles.demosLabel}>Demos</span>
            {DEMOS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={demo?.id === d.id ? styles.btnSelected : styles.btnSmall}
                onClick={() => onPickDemo(d)}
                aria-pressed={demo?.id === d.id}
              >
                {d.label}
              </button>
            ))}
          </div>

          <p className={styles.caption} aria-live="polite">
            {demo
              ? demo.caption
              : "Your own grid. Click cells to draw, then press play and see whether what you made survives."}
          </p>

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
