export function mountCameraControls(host, handle, { standalone = false, onEdit, onPartner } = {}) {
  const toolbar = document.createElement('div');
  toolbar.setAttribute('aria-label', '3D camera');
  toolbar.setAttribute('role', 'group');
  toolbar.style.cssText = 'position:absolute;top:8px;left:8px;display:flex;gap:6px;z-index:20;pointer-events:auto';
  const originalOverflow = document.body.style.overflow;
  let expanded = false;
  function addControl(label, glyph, select) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = glyph;
    control.setAttribute('aria-label', label);
    control.style.cssText = 'width:44px;height:44px;margin:0;padding:0;font:700 22px system-ui;touch-action:manipulation;border:1px solid #825c78;border-radius:8px;background:#2b1d2f;color:#fff';
    control.addEventListener('click', select);
    toolbar.append(control);
    return control;
  }
  addControl('Zoom in', '+', () => handle.zoom(.8));
  addControl('Zoom out', '−', () => handle.zoom(1.25));
  if (handle.viewHouse) addControl('View whole house', 'House', () => handle.viewHouse()).style.fontSize='11px';
  const expand = standalone ? null : addControl('Expand 3D room', '⛶', () => setExpanded(!expanded));
  if (onPartner) {
    const partner = addControl('Partner actions', '♡', () => onPartner(partner));
  }
  if (onEdit) addControl('Edit furniture', 'Edit', () => {
    if (expanded) setExpanded(false);
    onEdit();
  }).style.fontSize = '12px';
  function setExpanded(value) {
    expanded = value;
    host.style.cssText = value
      ? 'position:fixed;inset:0;z-index:1000;background:#130e1b' : 'position:absolute;inset:0;z-index:2';
    document.body.style.overflow = value ? 'hidden' : originalOverflow;
    expand.setAttribute('aria-label', value ? 'Close expanded 3D room' : 'Expand 3D room');
    expand.setAttribute('aria-pressed', String(value));
    handle.resize();
  }
  const escape = event => { if (event.key === 'Escape' && expanded) setExpanded(false); };
  document.addEventListener('keydown', escape);
  host.append(toolbar);
  return () => {
    document.removeEventListener('keydown', escape);
    if (expanded) document.body.style.overflow = originalOverflow;
    toolbar.remove();
  };

}
