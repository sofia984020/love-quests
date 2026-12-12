const pregnancy = 15 * 60_000;
const careLabels = { feed: 'fed', soothe: 'soothed', change: 'changed' };

export function familyStage(family, now = Date.now()) {
  if (family?.baby) return 'baby';
  if (!family?.dueAt) return 'none';
  return now >= family.dueAt ? 'ready' : 'expecting';
}

export function startFamily(save, now = Date.now()) {
  if (familyStage(save.family, now) !== 'none') throw new Error('Your family story has already started.');
  save.family = { dueAt: now + pregnancy };
}

export function welcomeBaby(save, value, now = Date.now()) {
  if (familyStage(save.family, now) !== 'ready') throw new Error('The baby is not due yet.');
  const name = value.trim().slice(0, 30);
  if (!name) throw new Error('Choose a name for your baby.');
  save.family = { baby: { name, bornAt: now, care: {} } };
}

export function careForBaby(save, action, now = Date.now()) {
  const baby = save.family?.baby;
  if (!baby || !Object.hasOwn(careLabels, action)) throw new Error('This care action is unavailable.');
  baby.care = { ...baby.care, [action]: now };
  if (action === 'feed' || action === 'soothe') {
    const key = action === 'feed' ? 'firstBottle' : 'firstSmile';
    baby.milestones ??= {};
    baby.milestones[key] ??= now;
  }
  return careLabels[action];
}
