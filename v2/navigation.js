// Room coordinates are metres. Furniture footprints include avatar clearance.
export const bounds = { minX: -4.15, maxX: 4.15, minZ: -2.95, maxZ: 3.15 };
const step = 0.25;

export function isClear(x, z, obstacles) {
  return x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ
    && !obstacles.some(({ minX, maxX, minZ, maxZ }) =>
      x >= minX && x <= maxX && z >= minZ && z <= maxZ);
}

function visible(start, end, obstacles) {
  const samples = Math.ceil(Math.hypot(end.x - start.x, end.z - start.z) / (step / 3));
  for (let i = 1; i <= samples; i++) {
    if (!isClear(start.x + (end.x - start.x) * i / samples,
      start.z + (end.z - start.z) * i / samples, obstacles)) return false;
  }
  return true;
}

export function route(start, end, obstacles) {
  if (!isClear(end.x, end.z, obstacles)) return null;
  // A newly placed object can cover a standing character. Permit one short
  // exit from the intersecting footprint before applying normal navigation.
  if (!isClear(start.x, start.z, obstacles)) {
    const solids = obstacles.filter(obstacle =>
      start.x < obstacle.minX || start.x > obstacle.maxX ||
      start.z < obstacle.minZ || start.z > obstacle.maxZ);
    for (let radius = step; radius <= 2; radius += step) {
      for (const [x, z] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const exit = { x: start.x + x, z: start.z + z };
        if (!isClear(exit.x, exit.z, obstacles) || !visible(start, exit, solids)) continue;
        const path = route(exit, end, obstacles);
        if (path) return [exit, ...path];
      }
    }
    return null;
  }
  if (visible(start, end, obstacles)) return [end];
  const frontier = [{ ...start, previous: null }];
  const visited = new Set();
  for (let i = 0; i < frontier.length; i++) {
    const point = frontier[i];
    if (visible(point, end, obstacles)) {
      const path = [end];
      for (let node = point; node.previous; node = node.previous) path.unshift(node);
      return path;
    }
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const next = { x: point.x + dx, z: point.z + dz, previous: point };
      const key = `${Math.round((next.x - start.x) / step)},${Math.round((next.z - start.z) / step)}`;
      if (visited.has(key) || !visible(point, next, obstacles)) continue;
      visited.add(key);
      frontier.push(next);
    }
  }
  return null;
}
