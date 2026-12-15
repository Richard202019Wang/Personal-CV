(() => {
  const trigger = document.getElementById('quick-trigger');
  const dialog = document.getElementById('quick');
  const input = document.getElementById('quick-find');
  const list = document.getElementById('quick-list');
  const options = Array.from(list.children);
  const empty = dialog.querySelector('[role="status"]');
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  trigger.querySelector('kbd').textContent = shortcut;
  trigger.title = 'Quick actions (' + shortcut + ')';
  trigger.hidden = false;

  let matches, current;
  options.forEach((option, i) => { option.id = 'quick-option-' + i; });
  function select(option) {
    current?.setAttribute('aria-selected', 'false');
    current = option;
    if (!current) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    current.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  // Keep search case- and accent-insensitive, including "resume".
  const plain = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  function filter() {
    const words = plain(input.value.trim()).split(/\s+/);
    matches = options.filter(option => {
      const text = plain(option.textContent + ' ' + option.dataset.tags);
      option.hidden = !words.every(word => text.includes(word));
      return !option.hidden;
    });
    empty.hidden = matches.length > 0;
    select(matches[0]);
  }

  function toggle() {
    if (dialog.open) return dialog.close();
    if (document.querySelector('dialog[open]')) return;
    const theme = document.getElementById('theme');
    const row = list.querySelector('[data-task="theme"]');
    row.querySelector('span').textContent = theme.getAttribute('aria-label');
    row.querySelector('use').setAttribute('href', theme.querySelector('use').getAttribute('href'));
    input.value = '';
    dialog.showModal();
    input.focus();
    filter();
    list.scrollTop = 0;
  }

  function jump(id) {
    const target = document.getElementById(id);
    const heading = target.querySelector('h2, h3') || target;
    heading.setAttribute('tabindex', '-1');
    const focus = () => heading.focus({ preventScroll: true });
    if (location.hash === '#' + id) {
      target.scrollIntoView();
      focus();
    } else {
      // Wait for the browser's own fragment navigation before focusing the heading.
      window.addEventListener('hashchange', focus, { once: true });
      location.hash = id;
    }
  }

  function choose(option) {
    if (!option) return;
    dialog.close();
    const { jump: id, task } = option.dataset;
    if (id) return jump(id);
    if (task === 'resume') return document.querySelector('a[download]').click();
    if (task === 'copy') jump('contact');
    document.getElementById(task).click();
  }

  trigger.addEventListener('click', toggle);
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.shiftKey || event.repeat) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      toggle();
    }
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  input.addEventListener('input', filter);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      choose(current);
    }
    if (matches.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select(matches[(matches.indexOf(current) + step + matches.length) % matches.length]);
    }
  });
  list.addEventListener('pointermove', event => {
    const option = event.target.closest('[role="option"]');
    if (event.pointerType === 'mouse' && option && option !== current) select(option);
  });
  list.addEventListener('click', event => choose(event.target.closest('[role="option"]')));
})();
