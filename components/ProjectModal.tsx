"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLACEHOLDER_LINK, type Project } from "@/lib/site";
import { ToolIcon } from "./ToolIcon";
import styles from "./ProjectModal.module.css";

const EXIT_MS = 160;

function CloseIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg
      width="15"
      height="15"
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

function LinkButton({
  href,
  label,
  children,
}: {
  href?: string;
  label: string;
  children: React.ReactNode;
}) {
  if (!href || href === PLACEHOLDER_LINK) {
    return (
      <span
        className={`${styles.iconBtn} ${styles.iconBtnPending}`}
        aria-hidden="true"
        title="Link coming soon"
      >
        {children}
      </span>
    );
  }
  return (
    <a
      className={styles.iconBtn}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      {children}
    </a>
  );
}

interface ProjectModalProps {
  project: Project | null;
  /** Rendered markdown for this project, produced at build time. */
  body: string;
  onClose: () => void;
}

export function ProjectModal({ project, body, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [closing, setClosing] = useState(false);

  /** Play the exit animation, then actually close. */
  const dismiss = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;
    setClosing(true);
    window.setTimeout(() => {
      dialog.close();
      setClosing(false);
      onClose();
    }, EXIT_MS);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      setClosing(false);
      dialog.showModal();
      // showModal() focuses the first focusable child, which would be the close
      // button. Focus the dialog itself so screen readers announce the title.
      dialog.focus();
    }
  }, [project]);

  // Esc fires `cancel`; intercept it so the exit animation still runs.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      dismiss();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, [dismiss]);

  // The page behind is inert while a modal is open, but it can still scroll.
  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [project]);

  /** Clicks land on the dialog element itself only when they hit the backdrop. */
  const onBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target === dialogRef.current) dismiss();
    },
    [dismiss]
  );

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.dialog} ${closing ? styles.closing : ""}`}
      onClick={onBackdropClick}
      aria-labelledby="project-modal-title"
      tabIndex={-1}
    >
      {project && (
        <div className={styles.shell}>
          <header className={styles.header}>
            <div className={styles.heading}>
              <h2 id="project-modal-title" className={styles.title}>
                {project.title}
              </h2>
              <p className={styles.outcome}>{project.outcome}</p>
              <div className={styles.meta}>
                <span>{project.year}</span>
                <span aria-hidden="true">·</span>
                <span>{project.role}</span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <LinkButton href={project.repo} label={`${project.title} source on GitHub`}>
                <ToolIcon name="GitHub" size={15} />
              </LinkButton>
              <LinkButton href={project.live} label={`${project.title} live site`}>
                <ArrowUpRight />
              </LinkButton>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={dismiss}
                aria-label="Close"
              >
                <CloseIcon />
              </button>
            </div>
          </header>

          <div className={styles.body}>
            <p className={styles.abstract}>{project.detail}</p>

            {body && (
              // Authored by us, parsed at build time, never user input.
              <div
                className={styles.prose}
                dangerouslySetInnerHTML={{ __html: body }}
              />
            )}

            <div className={styles.tags}>
              {project.tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
