"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAutomaton, type Automaton } from "@/lib/automaton";
import { PATTERNS } from "@/lib/patterns";
import {
  PLACEHOLDER_LINK,
  PROJECTS,
  type Project,
  type ProjectBodies,
} from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ProjectModal } from "./ProjectModal";
import { ToolIcon } from "./ToolIcon";
import styles from "./Work.module.css";

const CELL = 6;
const GAP = 2;
const COLS = 15;
const ROWS = 7;
const TICK_MS = 90;

function ArrowUpRight() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/**
 * Renders as a real link once a URL is set. While it's still the placeholder
 * it stays visible but dimmed and inert - a bare href="#" would jump the page
 * to the top, which is worse than doing nothing.
 */
function ProjectLink({
  href,
  label,
  icon,
}: {
  href?: string;
  label: string;
  icon: React.ReactNode;
}) {
  const pending = !href || href === PLACEHOLDER_LINK;

  if (pending) {
    return (
      <span
        className={`${styles.iconLink} ${styles.iconLinkPending}`}
        aria-hidden="true"
        title="Link coming soon"
      >
        {icon}
      </span>
    );
  }

  return (
    <a
      className={styles.iconLink}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      {icon}
    </a>
  );
}

/** Drops a seed in the middle of the row's little grid, whatever its size. */
function centeredOffset(pattern: readonly (readonly [number, number])[]) {
  const w = Math.max(...pattern.map(([x]) => x)) + 1;
  const h = Math.max(...pattern.map(([, y]) => y)) + 1;
  return [Math.floor((COLS - w) / 2), Math.floor((ROWS - h) / 2)] as const;
}

function WorkRow({ project, onOpen }: { project: Project; onOpen: () => void }) {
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

  return (
    <div className={styles.item}>
      {/* The row is a div, not a button: the repo/live links have to be
          siblings of the toggle, since anchors nested inside a button are
          invalid and don't reliably receive clicks. */}
      <div
        className={styles.row}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      >
        <button
          type="button"
          className={styles.rowToggle}
          onClick={onOpen}
          onFocus={onEnter}
          onBlur={onLeave}
          aria-haspopup="dialog"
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

        <div className={styles.links}>
          <ProjectLink
            href={project.repo}
            label={`${project.title} source on GitHub`}
            icon={<ToolIcon name="GitHub" size={14} />}
          />
          <ProjectLink
            href={project.live}
            label={`${project.title} live site`}
            icon={<ArrowUpRight />}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * `bodies` is the rendered markdown, keyed by project id, handed down from the
 * server component in Work.tsx. This half stays client-side for the canvases
 * and the dialog.
 */
export function WorkList({ bodies }: { bodies: ProjectBodies }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const active = PROJECTS.find((p) => p.id === openId) ?? null;

  // Keep the row that opened the modal focused when it closes, rather than
  // dropping focus to the top of the document.
  const onClose = useCallback(() => setOpenId(null), []);

  return (
    <>
      <div className={styles.list}>
        {PROJECTS.map((project) => (
          <WorkRow
            key={project.id}
            project={project}
            onOpen={() => setOpenId(project.id)}
          />
        ))}
      </div>

      <ProjectModal
        project={active}
        body={active ? (bodies[active.id] ?? "") : ""}
        onClose={onClose}
      />
    </>
  );
}
