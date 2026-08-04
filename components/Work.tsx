import { loadProjectBodies } from "@/lib/projectContent";
import { PROJECTS } from "@/lib/site";
import { Section } from "./Section";
import { WorkList } from "./WorkList";

/**
 * Server half: reads content/projects/*.md and parses it at build time, then
 * hands finished HTML to the client half. Keeping the read here is what stops
 * `marked` from being bundled for the browser.
 */
export async function Work() {
  const bodies = await loadProjectBodies(PROJECTS.map((p) => p.id));

  return (
    <Section
      id="work"
      label="Work (pls wait, need to bring my projects up again, i ran out of ec2)"
    >
      <WorkList bodies={bodies} />
    </Section>
  );
}
