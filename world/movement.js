const floor = { left: 54, right: 846, top: 340, bottom: 515 };
const cell = 18;
const speed = 188;
const acceleration = 460;
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const overlaps = (point, box) =>
  point.x > box.left &&
  point.x < box.right &&
  point.y > box.top &&
  point.y < box.bottom;

export function furnitureFootprints(props) {
  return props.map(({ item, image }) => {
    const halfWidth = image.displayWidth * 0.4 + 11;
    return {
      left: item.x - halfWidth,
      right: item.x + halfWidth,
      top: item.y - clamp(image.displayHeight * 0.19, 14, 38) - 8,
      bottom: item.y + 7,
    };
  });
}

function clearLine(from, to, boxes) {
  const samples = Math.max(1, Math.ceil(distance(from, to) / 6));
  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const sample = {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
    };
    if (boxes.some((box) => overlaps(sample, box))) return false;
  }
  return true;
}

export function planWalk(start, destination, boxes) {
  const goal = {
    x: clamp(destination.x, floor.left, floor.right),
    y: clamp(destination.y, floor.top, floor.bottom),
  };
  // A newly placed object can overlap the actor. Allow the first segment to leave it.
  const exitBoxes = boxes.filter((box) => !overlaps(start, box));
  if (
    clearLine(start, goal, exitBoxes) &&
    !boxes.some((box) => overlaps(goal, box))
  )
    return [goal];
  const nodes = [
    { ...start, score: 0, parent: -1 },
    { ...goal, score: Infinity, parent: -1 },
  ];
  if (boxes.some((box) => overlaps(goal, box))) nodes[1].blocked = true;
  for (let y = floor.top; y <= floor.bottom; y += cell) {
    for (let x = floor.left; x <= floor.right; x += cell) {
      const point = { x, y };
      if (!boxes.some((box) => overlaps(point, box)))
        nodes.push({ ...point, score: Infinity, parent: -1 });
    }
  }
  let best = 0;
  while (true) {
    let current = -1;
    let estimate = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const cost = node.score + distance(node, goal);
      if (!node.visited && !node.blocked && cost < estimate) {
        estimate = cost;
        current = i;
      }
    }
    if (current < 0) break;
    const here = nodes[current];
    here.visited = true;
    if (distance(here, goal) < distance(nodes[best], goal)) best = current;
    if (current === 1) break;
    for (let i = 1; i < nodes.length; i++) {
      const next = nodes[i];
      if (next.visited || next.blocked) continue;
      const length = distance(here, next);
      if (current !== 0 && i !== 1 && length > cell * 1.5) continue;
      if (
        here.score + length >= next.score ||
        !clearLine(here, next, current === 0 ? exitBoxes : boxes)
      )
        continue;
      next.score = here.score + length;
      next.parent = current;
    }
  }
  if (best === 0) return [];
  const points = [];
  for (let i = best; i > 0; i = nodes[i].parent) points.unshift(nodes[i]);
  const route = [];
  let previous = start;
  while (points.length) {
    let reachable = points.length - 1;
    while (
      reachable > 0 &&
      !clearLine(previous, points[reachable], route.length ? boxes : exitBoxes)
    )
      reachable--;
    previous = points[reachable];
    route.push({ x: previous.x, y: previous.y });
    points.splice(0, reachable + 1);
  }
  return route;
}

export function stepWalk(actor, movement, dt) {
  const route = movement.route;
  while (route.length && distance(actor, route[0]) < 1.5) route.shift();
  if (!route.length) {
    movement.speed = 0;
    return false;
  }
  const target = route[0];
  const remaining = distance(actor, target);
  let total = remaining;
  for (let i = 1; i < route.length; i++)
    total += distance(route[i - 1], route[i]);
  const desired = Math.min(speed, Math.sqrt(2 * acceleration * total));
  movement.speed += clamp(
    desired - movement.speed,
    -acceleration * dt,
    acceleration * dt,
  );
  const step = Math.min(remaining, movement.speed * dt);
  const dx = target.x - actor.x,
    dy = target.y - actor.y;
  actor.setPosition(
    actor.x + (dx * step) / remaining,
    actor.y + (dy * step) / remaining,
  );
  if (Math.abs(dx) > remaining * 0.22 && Math.abs(dx) > 2)
    actor.setFlipX(dx < 0);
  return true;
}
