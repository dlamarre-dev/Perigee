/**
 * NASA publishes a rover's path and its latest position in two feeds, and the path may lag by a drive or two
 * (190 m for Curiosity in late December 2026): the gap is joined with a straight segment, so the path drawn ends
 * at the rover.
 */
import type { RoverPositions, RoverTraverses } from './schemas';

/** Wider gaps are not joined: the straight line would stand for too much unknown driving. */
const MAX_GAP_DEG = 0.02;

export function joinLivePosition(
  path: RoverTraverses[string],
  live: RoverPositions[string] | undefined,
): RoverTraverses[string] {
  const [lon, lat] = path.lonLatDeg.slice(-2);
  if (!live || lon === undefined || lat === undefined) return path;
  const gap = Math.hypot((live.lonDeg - lon) * Math.cos((lat * Math.PI) / 180), live.latDeg - lat);
  if (gap === 0 || gap > MAX_GAP_DEG) return path;
  return { ...path, lonLatDeg: [...path.lonLatDeg, live.lonDeg, live.latDeg] };
}
