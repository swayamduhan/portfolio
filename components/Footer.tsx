"use client";

import { useCallback, useEffect, useState } from "react";
import { generationCounter } from "@/lib/generation";
import { EMAIL, SOCIALS } from "@/lib/site";
import { ToolIcon } from "./ToolIcon";
import styles from "./Footer.module.css";

export function Footer() {
  const [copied, setCopied] = useState(false);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setGeneration(generationCounter.value), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(id);
  }, [copied]);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (insecure context, permissions). Fall back to
      // opening a mail client so the affordance still does something useful.
      window.location.href = `mailto:${EMAIL}`;
    }
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.fade} aria-hidden="true" />

      <div className={styles.row}>
        <button type="button" className={styles.email} onClick={onCopy}>
          <span aria-live="polite">{copied ? "copied ✓" : EMAIL}</span>
        </button>

        <div className={styles.socials}>
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconLink}
              aria-label={s.name}
            >
              <ToolIcon name={s.name} size={15} />
            </a>
          ))}
        </div>
      </div>

      <div className={styles.colophon} suppressHydrationWarning>
        © 2026 Swayam Duhan · Gen {generation}
      </div>
    </footer>
  );
}
