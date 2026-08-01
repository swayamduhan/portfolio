"use client";

import { useEffect, useState } from "react";
import { ToolIcon } from "./ToolIcon";
import styles from "./Nav.module.css";

/** Glider, row-major over a 3x3 grid. */
const GLIDER_CELLS = [1, 5, 6, 7, 8];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.inner}>
        <a href="#top" className={styles.brand} aria-label="Swayam Duhan, back to top">
          <div className={styles.mark} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className={GLIDER_CELLS.includes(i) ? styles.cellOn : styles.cell}
              />
            ))}
          </div>
          <span className={styles.wordmark}>swayam</span>
        </a>

        <div className={styles.links}>
          <a href="#about" className={styles.link}>
            About
          </a>
          <a href="#work" className={styles.link}>
            Work
          </a>
          <a href="#stack" className={styles.link}>
            Stack
          </a>
        </div>

        <div className={styles.actions}>
          <a
            href="/resume.pdf"
            download="Swayam-Duhan-Resume.pdf"
            className={styles.resume}
          >
            RÉSUMÉ ↓
          </a>
          <a
            href="https://github.com/swayamduhan"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            aria-label="GitHub"
          >
            <ToolIcon name="GitHub" size={14} />
          </a>
        </div>
      </div>
    </nav>
  );
}
