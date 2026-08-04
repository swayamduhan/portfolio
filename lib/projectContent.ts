import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";

import type { ProjectBodies } from "./site";

/**
 * Long-form project write-ups live as markdown in content/projects/<id>.md.
 *
 * This module is server-only and the page is statically prerendered, so the
 * markdown is parsed once at build time and `marked` never reaches the client
 * bundle - the browser only ever receives the finished HTML string.
 *
 * Structured fields (year, role, tags, links) stay in lib/site.ts where they
 * are typed. Markdown carries prose only, which is why there is no frontmatter
 * and no frontmatter parser.
 */

const CONTENT_DIR = path.join(process.cwd(), "content", "projects");

marked.setOptions({ gfm: true, breaks: false });

async function renderOne(id: string): Promise<string> {
  try {
    const raw = await readFile(path.join(CONTENT_DIR, `${id}.md`), "utf8");
    return await marked.parse(raw);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return "";
    throw err;
  }
}

/** Returns id -> rendered HTML. Missing files yield "" rather than failing the build. */
export async function loadProjectBodies(ids: string[]): Promise<ProjectBodies> {
  const entries = await Promise.all(
    ids.map(async (id) => [id, await renderOne(id)] as const)
  );
  return Object.fromEntries(entries);
}
