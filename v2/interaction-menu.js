export function createInteractionMenu(host, canvas) {
  const menu = document.createElement('div');
  menu.className = 'lq3d-context';
  menu.hidden = true;
  menu.setAttribute('role', 'group');
  const style = document.createElement('style');
  style.textContent = `
    .lq3d-context {position:absolute;z-index:24;width:min(231px,calc(100% - 16px));max-height:min(265px,calc(100% - 72px));
      overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border:1px solid #aa7b81;border-radius:12px;
      background:#261c2bf5;color:#faeee9;padding:8px;box-shadow:0 12px 28px #100b17b8;font:14px system-ui}
    .lq3d-context header {display:flex;align-items:center;justify-content:space-between;padding-left:6px}
    .lq3d-context button {text-align:left;color:#ffeae7;background:#483346;border:0;border-radius:7px;
      padding:9px;margin:2px 0;width:100%;min-height:36px;font:inherit;cursor:pointer}
    .lq3d-context header button {width:36px;text-align:center}
    .lq3d-context .lq3d-categories {display:flex;gap:5px;flex-wrap:wrap}
    .lq3d-context .lq3d-categories button {width:auto;padding:5px 8px;font-size:12px}
    .lq3d-context button[aria-pressed=true] {background:#f4c19f;color:#2b1d2f}
  `;
  host.append(style, menu);
  let lastFocus;
  function close(restore = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    if (restore) lastFocus?.focus?.({ preventScroll: true });
  }
  function keydown(event) {
    if (event.key === 'Escape' && !menu.hidden) {
      event.stopImmediatePropagation();
      close(true);
    }
  }
  host.addEventListener('keydown', keydown);
  return {
    close,
    show(label, groups, point) {
      lastFocus = document.activeElement;
      menu.replaceChildren();
      menu.setAttribute('aria-label', label);
      const header = document.createElement('header');
      const title = document.createElement('strong');
      title.textContent = label;
      const dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.setAttribute('aria-label', 'Close interactions');
      dismiss.textContent = '×';
      dismiss.onclick = () => close(true);
      header.append(title, dismiss);
      menu.append(header);
      function addChoices(container, choices) {
        for (const [text, callback] of choices) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.onclick = () => { close(); callback(); };
          container.append(button);
        }
      }
      const categories = groups.filter(([label]) => label);
      if (categories.length) {
        const tabs = document.createElement('div');
        tabs.className = 'lq3d-categories';
        const panel = document.createElement('div');
        const choices = categories.map(([category, items]) => {
          const tab = document.createElement('button');
          tab.type = 'button';
          tab.textContent = category;
          tab.onclick = () => {
            for (const option of tabs.children) option.setAttribute('aria-pressed', String(option === tab));
            panel.replaceChildren();
            addChoices(panel, items);
            menu.scrollTop = 0;
          };
          tabs.append(tab);
          return tab;
        });
        menu.append(tabs, panel);
        choices[0].click();
      }
      for (const [category, items] of groups) if (!category) addChoices(menu, items);
      menu.hidden = false;
      menu.scrollTop = 0;
      const bounds = canvas.getBoundingClientRect();
      const outer = host.getBoundingClientRect();
      const x = (point?.clientX ?? bounds.left + bounds.width / 2) - outer.left;
      const y = (point?.clientY ?? bounds.top + bounds.height / 2) - outer.top;
      menu.style.left = Math.max(8, Math.min(x + 10, outer.width - menu.offsetWidth - 8)) + 'px';
      menu.style.top = Math.max(56, Math.min(y - 26, outer.height - menu.offsetHeight - 8)) + 'px';
    }
  };
}
