// Positions in metres. Room fixtures retain their own local coordinate systems.
export const housePlan = {
  bedroom: [-9.48, 0], living: [0, 0], kitchen: [9.48, 0],
  bathroom: [-9.48, -7.48], balcony: [0, -7.48], garden: [9.48, -7.48],
  gothic: [18.96, -7.48]
};

export function roomPath(from, to) {
  const frontier = [[from]];
  const visited = new Set([from]);
  for (const path of frontier) {
    const current = path.at(-1);
    if (current === to) return path;
    const [x,z] = housePlan[current];
    for (const [key,[nx,nz]] of Object.entries(housePlan)) {
      if (visited.has(key) || Math.abs(nx-x)+Math.abs(nz-z)>9.5) continue;
      visited.add(key);
      frontier.push([...path,key]);
    }
  }
  return [];
}

export function passageCandidates(from, to) {
  const [x,z] = housePlan[from], [nx,nz] = housePlan[to];
  const sx=Math.sign(nx-x),sz=Math.sign(nz-z);
  return [-1.65,-1.24,-.72,.55,1.25,2.22,-2.17,-3.65,3.67,4.08,-4.08].map(offset => {
    if (sx) return { exit:{x:4.10*sx,z:offset}, entry:{x:-4.10*sx,z:offset} };
    return { exit:{x:offset,z:sz>0?3.10:-2.90}, entry:{x:offset,z:sz>0?-2.90:3.10} };
  });
}
