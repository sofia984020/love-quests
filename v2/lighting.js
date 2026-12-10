const moments = [
  { hour: 0, sky: '#151B38', sun: '#A7B5FF', sea: '#263652', key: .13, fill: .47, lamps: .82 },
  { hour: 6, sky: '#EDB5A5', sun: '#FFBC88', sea: '#4F728D', key: .72, fill: .78, lamps: .26 },
  { hour: 12, sky: '#9DD3F0', sun: '#FFF0D9', sea: '#568CA0', key: 1.35, fill: 1.04, lamps: .05 },
  { hour: 18, sky: '#E79B92', sun: '#FFAB6F', sea: '#566888', key: 1.05, fill: .79, lamps: .38 },
  { hour: 21, sky: '#282C51', sun: '#AEB9FA', sea: '#2E4261', key: .22, fill: .53, lamps: .8 },
  { hour: 24, sky: '#151B38', sun: '#A7B5FF', sea: '#263652', key: .13, fill: .47, lamps: .82 }
];

export function initLighting({ B, scene, ambient, sun, sea, selector, clock }) {
  const parsed = moments.map(moment => ({
    ...moment, sky: B.Color3.FromHexString(moment.sky), sun: B.Color3.FromHexString(moment.sun),
    sea: B.Color3.FromHexString(moment.sea)
  }));
  const lamp = new B.PointLight('warm room lighting', new B.Vector3(1.6, 2.65, -.3), scene);
  lamp.diffuse = B.Color3.FromHexString('#FFC38D');
  lamp.range = 10;
  let hour = 17.5;
  let lastRendered = -1;
  const presets = { day: 12, sunset: 18, night: 22 };

  function render() {
    const upper = parsed.findIndex(moment => moment.hour > hour);
    const before = parsed[upper - 1];
    const after = parsed[upper];
    const fraction = (hour - before.hour) / (after.hour - before.hour);
    const sky = B.Color3.Lerp(before.sky, after.sky, fraction);
    scene.clearColor.set(sky.r, sky.g, sky.b, 1);
    sun.diffuse.copyFrom(B.Color3.Lerp(before.sun, after.sun, fraction));
    sea.albedoColor.copyFrom(B.Color3.Lerp(before.sea, after.sea, fraction));
    sea.emissiveColor.copyFrom(sea.albedoColor).scaleInPlace(.26);
    sun.intensity = before.key + (after.key - before.key) * fraction;
    ambient.intensity = before.fill + (after.fill - before.fill) * fraction;
    lamp.intensity = before.lamps + (after.lamps - before.lamps) * fraction;
    const phase = (hour - 6) / 24 * Math.PI * 2;
    sun.direction.set(-Math.cos(phase) * .7, -(.35 + Math.max(0, Math.sin(phase)) * 1.2), -.8).normalize();
    const minutes = Math.floor(hour * 60);
    clock.value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    lastRendered = hour;
  }

  selector.addEventListener('change', () => {
    const preset = presets[selector.value];
    if (preset !== undefined) hour = preset;
    render();
  });
  render();

  return seconds => {
    if (selector.value !== 'auto') return;
    hour = (hour + seconds * .025) % 24;
    if (Math.abs(hour - lastRendered) >= .015) render();
  };
}
