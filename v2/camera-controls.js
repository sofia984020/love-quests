export function mountCameraControls(host, handle, { standalone = false, onEdit, onPartner } = {}) {
  const toolbar = document.createElement('div');
  toolbar.setAttribute('aria-label', '3D camera');
  toolbar.setAttribute('role', 'group');
  toolbar.style.cssText = 'position:absolute;top:8px;left:8px;display:flex;gap:6px;z-index:20;pointer-events:auto';
  const originalOverflow = document.body.style.overflow;
  let expanded = false;
  function addControl(label, glyph, select, group = toolbar) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = glyph;
    control.setAttribute('aria-label', label);
    control.style.cssText = 'width:44px;height:44px;margin:0;padding:0;font:700 22px system-ui;touch-action:manipulation;border:1px solid #825c78;border-radius:8px;background:#2b1d2f;color:#fff';
    control.addEventListener('click', select);
    group.append(control);
    return control;
  }

  if (handle.viewHouse) addControl('View whole house', 'House', () => handle.viewHouse()).style.fontSize='11px';
  const expand = standalone ? null : addControl('Expand 3D room', '⛶', () => setExpanded(!expanded));
  if (onPartner) {
    const partner = addControl('Partner actions', '♡', () => onPartner(partner));
  }
  const cameraSettings = document.createElement('details');
  cameraSettings.className = 'lq-camera-options';
  const summary = document.createElement('summary');
  summary.textContent = 'Camera';
  const options = document.createElement('div');
  if (standalone) {
    summary.style.cssText = 'padding:12px;color:white;background:#2b1d2f;border-radius:8px';
    options.style.cssText = 'position:absolute;display:flex;gap:4px;background:#2b1d2f;padding:4px';
  }
  cameraSettings.append(summary, options);
  toolbar.append(cameraSettings);
  addControl('Zoom in', '+', () => handle.zoom(.8), options);
  addControl('Zoom out', '−', () => handle.zoom(1.25), options);
  if (onEdit) addControl('Edit furniture', 'Edit', () => {
    cameraSettings.open = false;
    if (expanded) setExpanded(false);
    onEdit();
  }, options).style.fontSize = '12px';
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
