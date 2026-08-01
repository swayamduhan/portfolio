import { STACK } from "@/lib/site";
import { Section } from "./Section";
import { ToolIcon } from "./ToolIcon";
import styles from "./Stack.module.css";

export function Stack() {
  return (
    <Section id="stack" label="Stack">
      <div className={styles.groups}>
        {STACK.map((group) => (
          <div key={group.label} className={styles.group}>
            <div className={styles.groupLabel}>{group.label}</div>
            <ul className={styles.tools}>
              {group.tools.map((tool) => (
                <li key={tool} className={styles.tool}>
                  <ToolIcon name={tool} size={15} className={styles.icon} />
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
