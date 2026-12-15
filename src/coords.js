// Coordinate conversion calibrated to the wider Google Maps satellite view
// Viewport: 1024x576 at 295m altitude centered on -5.3178125, 119.3671784

export const SCENE_WIDTH = 520;  // meters (West to East)
export const SCENE_DEPTH = 292.5; // meters (North to South)
export const TILT_RAD = -0.39;   // ~ -22.3 deg alignment of Jl. Poros & Lapangan grid

export const CENTER_LAT = -5.3178125;
export const CENTER_LON = 119.3671784;

const METERS_PER_DEG_LAT = 110574;
const METERS_PER_DEG_LON = 111320 * Math.cos((CENTER_LAT * Math.PI) / 180);

/**
 * Convert normalized Google Maps screenshot coordinates (u: 0..1 left->right, v: 0..1 top->bottom)
 * into 3D world meters (x: East+, z: South+).
 */
export function uvToWorld(u, v) {
  return {
    x: (u - 0.5) * SCENE_WIDTH,
    z: (v - 0.5) * SCENE_DEPTH,
  };
}

/**
 * Convert 3D world (x, z) meters back to approximate geographic (lat, lon).
 */
export function worldToLatLon(x, z) {
  const lat = CENTER_LAT - z / METERS_PER_DEG_LAT;
  const lon = CENTER_LON + x / METERS_PER_DEG_LON;
  return { lat, lon };
}
