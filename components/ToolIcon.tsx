import { brandIcons } from "@/lib/icons.generated";
import { glyphRects } from "@/lib/glyphs";

interface ToolIconProps {
  name: string;
  size?: number;
  className?: string;
}

/**
 * Renders a tool's brand mark, or - for tools with no usable brand icon - a
 * Game of Life still life standing in for it. Both are solid fills in
 * currentColor, so they share weight and inherit hover colour for free.
 */
export function ToolIcon({ name, size = 16, className }: ToolIconProps) {
  const path = brandIcons[name];

  if (path) {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d={path} />
      </svg>
    );
  }

  const rects = glyphRects(name);
  if (!rects) return null;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.size} height={r.size} />
      ))}
    </svg>
  );
}
