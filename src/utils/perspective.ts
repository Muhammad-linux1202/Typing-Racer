/**
 * Shared 3D perspective highway geometry used by the canvas renderer,
 * approaching word gates, laser pulses, particle bursts, and the player car.
 */

export const HORIZON_Y_NORM = 0.41;
export const COLLISION_Y_NORM = 0.75;
export const CAR_Y_NORM = 0.78;

/** Half-width of the highway at the horizon (normalized to viewport width) */
export const ROAD_TOP_HALF_WIDTH = 0.042;
/** Half-width of the highway at the bottom edge of the viewport */
export const ROAD_BOTTOM_HALF_WIDTH = 0.56;

export function getDepthFactor(progress: number): number {
  const clamped = Math.max(0, Math.min(1.15, progress));
  // Smooth perspective curve so distant words grow naturally and accelerate optically
  return Math.pow(clamped, 1.65);
}

export function getRoadYNorm(depth: number): number {
  return HORIZON_Y_NORM + (1 - HORIZON_Y_NORM) * depth;
}

export function getRoadHalfWidthNorm(yNorm: number): number {
  const t = Math.max(0, (yNorm - HORIZON_Y_NORM) / (1 - HORIZON_Y_NORM));
  return ROAD_TOP_HALF_WIDTH + (ROAD_BOTTOM_HALF_WIDTH - ROAD_TOP_HALF_WIDTH) * t;
}

/**
 * Returns the normalized screen coordinates (0..1) and scale for a given lane (0,1,2)
 * and word progress (0 = horizon, 1 = car bumper).
 */
export function projectWordPosition(
  lane: 0 | 1 | 2,
  progress: number
): { xNorm: number; yNorm: number; scale: number; depth: number } {
  const depth = getDepthFactor(progress);
  const yNorm = HORIZON_Y_NORM + (COLLISION_Y_NORM - HORIZON_Y_NORM) * depth;
  const halfWidth = getRoadHalfWidthNorm(yNorm);

  // Lane centers: left = -0.60, center = 0, right = +0.60 of half-width
  // Spread gently so wide words remain crisp and non-overlapping
  const laneOffset = lane === 0 ? -0.6 : lane === 2 ? 0.6 : 0;
  // Extra small spread near the horizon so initial words never stack visually
  const xNorm = 0.5 + laneOffset * Math.max(halfWidth, 0.145 * (0.45 + 0.55 * depth));
  const scale = 0.56 + 0.56 * depth;

  return { xNorm, yNorm, scale, depth };
}

/**
 * Returns the normalized horizontal center (0..1) of the player car when aligned to a lane.
 */
export function getCarLaneXNorm(lane: 0 | 1 | 2): number {
  const halfWidth = getRoadHalfWidthNorm(CAR_Y_NORM);
  const laneOffset = lane === 0 ? -0.58 : lane === 2 ? 0.58 : 0;
  return 0.5 + laneOffset * halfWidth;
}
