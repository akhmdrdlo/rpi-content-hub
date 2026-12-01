/**
 * Fine diagonal line hatch, the "gold foil" texture. Render inside an SVG <defs>
 * and reference with fill={`url(#${id})`}.
 */
export function HatchFill({
  id,
  spacing = 2.2,
  angle = 45,
  strokeWidth = 0.45,
}: {
  id: string;
  spacing?: number;
  angle?: number;
  strokeWidth?: number;
}) {
  return (
    <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <line x1="0" y1="0" x2="0" y2={spacing} stroke="currentColor" strokeWidth={strokeWidth} />
    </pattern>
  );
}
