// A sign as SVG, for the marks that carry one.
import type { Sign } from './signs';

/** The sign in white, over its edge where it has one. It goes into an SVG of 24 by 24. */
export function SignPaths({ sign: { fill, line, width = 0, edge } }: { sign: Sign }) {
  const layer = (color: string, more: number) => (
    <g stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {fill && <path d={fill} fill={color} strokeWidth={more} />}
      {line && <path d={line} fill="none" strokeWidth={width + more} />}
    </g>
  );
  return (
    <>
      {edge && layer(edge, 1.5)}
      {layer('#fff', 0)}
    </>
  );
}
