"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAutomaton, type Automaton } from "@/lib/automaton";
import { PATTERNS } from "@/lib/patterns";
import { PROJECTS, type Project } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Section } from "./Section";
import styles from "./Work.module.css";

const CELL = 6;
const GAP = 2;
const COLS = 15;
const ROWS = 7;
const TICK_MS = 90;

/** Drops a seed in the middle of the row's little grid, whatever its size. */
function centeredOffset(pattern: readonly (readonly [number, number])[]) {
  const w = Math.max(...pattern.map(([x]) => x)) + 1;
  const h = Math.max(...pattern.map(([, y]) => y)) + 1;
  return [Math.floor((COLS - w) / 2), Math.floor((ROWS - h) / 2)] as const;
}

function WorkRow({
  project,
  expanded,
  onToggle,
}: {
  project: Project;
  expanded: boolean;
  onToggle: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const autoRef = useRef<Automaton | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const auto = createAutomaton(canvas, {
      cols: COLS,
      rows: ROWS,
      cellPx: CELL,
      gapPx: GAP,
      tickMs: TICK_MS,
      opacityMin: 0.07,
      opacityMax: 0.1,
    });
    autoRef.current = auto;
    return () => {
      auto.destroy();
      autoRef.current = null;
    };
  }, []);

  const onEnter = useCallback(() => {
    const auto = autoRef.current;
    if (!auto) return;
    const pattern = PATTERNS[project.pattern];
    const [ox, oy] = centeredOffset(pattern);
    auto.seed(pattern, ox, oy);
    if (reduced) auto.redraw();
    else auto.start();
  }, [project.pattern, reduced]);

  const onLeave = useCallback(() => {
    const auto = autoRef.current;
    if (!auto) return;
    auto.stop();
    auto.clear();
  }, []);

  const panelId = `project-${project.id}-panel`;

  return (
    <div className={styles.item}>
      <button
        type="button"
        className={styles.row}
        onClick={onToggle}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
        aria-expanded={expanded}
        aria-controls={panelId}
      >
        <span className={styles.left}>
          <span className={styles.title}>{project.title}</span>
          <span className={styles.outcome}>{project.outcome}</span>
        </span>

        <span className={styles.right}>
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          <span className={styles.metaCol}>
            <span>{project.year}</span>
            <span>{project.role}</span>
          </span>
        </span>
      </button>

      {expanded && (
        <div id={panelId} className={styles.panel}>
          <p className={styles.detail}>{project.detail}</p>
          <div className={styles.tags}>
            {project.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
            {project.repo && (
              <a
                className={styles.linkTag}
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                GITHUB ↗
              </a>
            )}
            {project.live && (
              <a
                className={styles.linkTag}
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                LIVE ↗
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Work() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <Section id="work" label="Work (pls wait, need to bring my projects up again, i ran out of ec2)">
      <div className={styles.list}>
        {PROJECTS.map((project) => (
          <WorkRow
            key={project.id}
            project={project}
            expanded={expandedId === project.id}
            onToggle={() =>
              setExpandedId((current) => (current === project.id ? null : project.id))
            }
          />
        ))}
      </div>
    </Section>
  );
}
