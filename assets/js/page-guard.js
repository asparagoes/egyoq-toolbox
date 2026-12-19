// A courtesy barrier for public pages. Anything served to a browser is still public.
(() => {
  const editors = 'input, textarea, select, [contenteditable], [role="textbox"]';
  const artwork = '[data-toolbox-art]';
  let notice, timer;

  function explain(message) {
    if (!notice) {
      notice = document.createElement('div');
      notice.setAttribute('role', 'status');
      notice.style.cssText = `
        position: fixed; z-index: 2147483647; left: 50%; transform: translateX(-50%);
        bottom: max(16px, env(safe-area-inset-bottom)); pointer-events: none;
        box-sizing: border-box; width: max-content; max-width: calc(100% - 32px);
        border-radius: 12px; padding: 10px 16px; color: white; background: #242426;
        font: 500 14px/1.45 system-ui, sans-serif; text-align: center;
      `;
      document.body.append(notice);
    }
    notice.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => {
      notice.remove();
      notice = null;
    }, 2800);
  }

  // Bubble at window so a tool's own shortcuts (including PDF save/export) win.
  window.addEventListener('keydown', event => {
    if (!event.cancelable || event.defaultPrevented || event.isComposing ||
        event.getModifierState?.('AltGraph')) return;

    const { ctrlKey, metaKey, altKey, shiftKey } = event;
    const control = ctrlKey && !metaKey && !altKey;
    const command = metaKey && !ctrlKey;
    // Option can turn event.key into a symbol or a dead key on macOS.
    const key = (command && altKey && event.code?.startsWith('Key'))
      ? event.code.slice(3).toLowerCase() : event.key.toLowerCase();
    const save = (control || (command && !altKey)) && !shiftKey && key === 's';
    const inspect = (control && shiftKey && ['i', 'j', 'c', 'k'].includes(key)) ||
      (command && altKey && !shiftKey && ['i', 'j', 'c', 'k', 'u'].includes(key)) ||
      (control && !shiftKey && key === 'u') ||
      (key === 'f12' && !ctrlKey && !metaKey && !altKey && !shiftKey);

    if (!save && !inspect) return;
    if (event.target.closest?.(editors) && key !== 'f12') return;
    event.preventDefault();
    if (!event.repeat) explain(save
      ? 'Please use the tool’s own save or export options when available.'
      : 'Inspection shortcuts are limited here.');
  });

  window.addEventListener('contextmenu', event => {
    if (!event.cancelable || event.defaultPrevented) return;
    // Keep keyboard menus, selected text, downloads and user-provided media usable.
    if (event.button !== 2 && !event.ctrlKey && event.pointerType !== 'touch') return;
    const target = event.target;
    if (!target.closest || target.closest(editors + ', a[download]') ||
        window.getSelection()?.isCollapsed === false) return;
    if (!target.closest(artwork) && target.closest('a[href], img, canvas, video, audio')) return;
    event.preventDefault();
  });

  // Only site artwork opts in. Do not block file drops or tool drag controls.
  window.addEventListener('dragstart', event => {
    if (event.target.closest?.(artwork)) event.preventDefault();
  });
})();
