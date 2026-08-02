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
        I love exploring all sorts of new & old tech including stuff like Computer Graphics <span className={styles.span}>(I want to make my own Raytracing engine soon and did I tell I love WebGL?)</span>, Neural Networks, Design Explorations, and maybe Distributed Systems one day <span className={styles.span}>(kind of know things about blockchains so far)</span>. And LLMs make that exploration
        absurdly fast compared to how it used to be — most of what I build now starts as
        a conversation.
      </p>
      <p className={styles.p}>
        Somewhere in there, sunk cost fallacy got me this far — and eventually I didn't have a choice to quit.
      </p>
    </Section>
  );
}
