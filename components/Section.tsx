import styles from "./Section.module.css";

interface SectionProps {
  id?: string;
  label: string;
  children: React.ReactNode;
}

export function Section({ id, label, children }: SectionProps) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id ?? label}-label`}>
      <h2 id={`${id ?? label}-label`} className={styles.label}>
        {label}
      </h2>
      {children}
    </section>
  );
}
