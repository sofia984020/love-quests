export function mountCameraDrag(canvas, camera, B, takeControl) {
  const pointers = new Map();
  let dragged = false;
  let rotate = false;

  function down(event) {
    if (event.button !== 0 && event.button !== 2) return;
    if (!pointers.size) {
      dragged = false;
      rotate = event.button === 2 || event.shiftKey;
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY,
      startX: event.clientX, startY: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    if (pointers.size > 1) dragged = true;
  }

  function move(event) {
    const point = pointers.get(event.pointerId);
    if (!point) return;
    const x = event.clientX;
    const y = event.clientY;
    const other = [...pointers.values()].find(pointer => pointer !== point);
    if (!dragged && Math.hypot(x - point.startX, y - point.startY) < 8) return;
    dragged = true;
    takeControl();
    if (event.pointerType === 'mouse') canvas.style.cursor = 'grabbing';

    let dx = x - point.x;
    let dy = y - point.y;
    if (other) {
      const previous = Math.hypot(point.x - other.x, point.y - other.y);
      const distance = Math.hypot(x - other.x, y - other.y);
      camera.radius = Math.max(camera.lowerRadiusLimit,
        Math.min(camera.upperRadiusLimit, camera.radius * Math.max(12, previous) / Math.max(12, distance)));
      const before = Math.atan2(point.y - other.y, point.x - other.x);
      const after = Math.atan2(y - other.y, x - other.x);
      const twist = after - before;
      camera.alpha -= Math.atan2(Math.sin(twist), Math.cos(twist));
      dx *= .5;
      dy *= .5;
    }
    if (rotate && !other) {
      camera.alpha -= dx * .009;
      camera.beta = Math.max(camera.lowerBetaLimit, Math.min(camera.upperBetaLimit, camera.beta - dy * .009));
    } else {
      const scale = 2 * camera.radius * Math.tan(camera.fov / 2) / Math.max(1, canvas.clientHeight);
      const sin = Math.sin(camera.alpha);
      const cos = Math.cos(camera.alpha);
      const tilt = Math.max(.23, Math.cos(camera.beta));
      camera.target = new B.Vector3(
        camera.target.x + (-sin * dx - cos * dy / tilt) * scale,
        camera.target.y,
        camera.target.z + (cos * dx - sin * dy / tilt) * scale);
    }
    point.x = x;
    point.y = y;
  }

  function end(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) canvas.style.cursor = 'grab';
  }

  const listeners = { pointerdown: down, pointermove: move, pointerup: end, pointercancel: end,
    lostpointercapture: end, contextmenu: event => event.preventDefault() };
  canvas.style.cursor = 'grab';
  for (const [name, handler] of Object.entries(listeners)) canvas.addEventListener(name, handler, true);
  return {
    didDrag: () => dragged,
    dispose() {
      for (const [name, handler] of Object.entries(listeners)) canvas.removeEventListener(name, handler, true);
    }
  };
}
