import { Section } from "./Section";
import styles from "./About.module.css";

export function About() {
  return (
    <Section id="about" label="About">
      <p className={styles.p}>
        I&rsquo;m a full-stack engineer with a taste for design — most of my work sits at
        the seam between the two, where an interface&rsquo;s logic and its feel are the
        same problem.
      </p>
      <p className={styles.p}>
        I love exploring new tech and learning as I go. LLMs make that exploration
        absurdly fast compared to how it used to be — most of what I build now starts as
        a conversation.
      </p>
      <p className={styles.p}>
        Somewhere in there, sunk cost fallacy got me this far — I wanted to win, and
        eventually I didn&rsquo;t have a choice.
      </p>
    </Section>
  );
}
