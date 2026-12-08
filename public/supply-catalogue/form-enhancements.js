const categoryData = fetch('content-categories.json').then(response => {
  if (!response.ok) throw new Error('Categories unavailable');
  return response.json();
}).catch(() => []);

function enhanceSourceForm() {
  const form = document.getElementById('mf');
  if (!form || !form.querySelector('[name="gs_IN"], [name="geo"]') || form.dataset.enhanced) return;
  form.dataset.enhanced = 'true';
  form.classList.add('source-enhanced');
  form.querySelectorAll('.pane').forEach(pane => {
    const title = pane.querySelector('h3');
    if (title) title.classList.add('source-pane-title');
  });
  const categoryInput = form.querySelector('[name="cats"]');
  if (categoryInput) {
    const oldLabel = categoryInput.closest('label');
    const label = document.createElement('div');
    label.className = 'content-category-field';
    const caption = document.createElement('div');
    caption.textContent = 'Content categories';
    label.append(caption, categoryInput);
    oldLabel.replaceWith(label);
    const details = document.createElement('details');
    details.className = 'content-picker';
    const summary = document.createElement('summary');
    summary.textContent = 'Select content categories';
    const panel = document.createElement('div');
    panel.className = 'content-picker-panel';
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Search content categories';
    search.setAttribute('aria-label', 'Search content categories');
    const choices = document.createElement('div');
    choices.className = 'content-picker-choices';
    panel.append(search, choices);
    details.append(summary, panel);
    const selected = new Set(categoryInput.value ? categoryInput.value.split(' | ').filter(Boolean) : []);
    const chips = document.createElement('div');
    chips.className = 'content-selected';
    const refresh = () => {
      categoryInput.value = [...selected].join(' | ');
      summary.textContent = selected.size ? `${selected.size} selected` : 'Select content categories';
      chips.replaceChildren();
      selected.forEach(name => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.textContent = `${name} ×`;
        chip.setAttribute('aria-label', `Remove ${name}`);
        chip.onclick = () => { selected.delete(name); refresh(); choices.querySelectorAll('input').forEach(input => { input.checked = selected.has(input.value); }); };
        chips.append(chip);
      });
    };
    categoryInput.type = 'hidden';
    label.append(details, chips);
    const note = document.createElement('small');
    note.textContent = 'IAB Tech Lab Content Taxonomy 3.1. Existing category values are retained.';
    label.append(note);
    refresh();
    categoryData.then(categories => {
      if (!form.isConnected) return;
      const options = [...selected, ...categories.map(category => category.path || category.name)];
      [...new Set(options)].forEach(name => {
        const option = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox'; input.value = name; input.checked = selected.has(name);
        input.onchange = () => { input.checked ? selected.add(name) : selected.delete(name); refresh(); };
        option.append(input, document.createTextNode(name));
        choices.append(option);
      });
      if (!categories.length) note.textContent = 'Category list could not load. Existing selections are preserved; reopen to retry.';
    });
    search.oninput = () => { choices.querySelectorAll('label').forEach(option => { option.hidden = !option.textContent.toLowerCase().includes(search.value.toLowerCase()); }); };
    document.addEventListener('click', event => { if (details.isConnected && !details.contains(event.target)) details.open = false; }, { signal: sourceFormEvents(form).signal });
  }
  const geography = form.querySelector('[data-pane="geo"]');
  if (geography) {
    const oldGrid = geography.querySelector('.form');
    const oldValues = new Map([...oldGrid.querySelectorAll('input')].map(input => [input.name, input.value]));
    const distribution = document.createElement('div');
    distribution.className = 'traffic-distribution';
    const heading = document.createElement('h4'); heading.textContent = 'Traffic distribution';
    const description = document.createElement('p'); description.textContent = 'Set country weights. The preview and saved distribution are normalized to 100%.';
    const rows = document.createElement('div');
    distribution.append(heading, description, rows);
    const oldNote = oldGrid.previousElementSibling;
    if (oldNote?.tagName === 'P') oldNote.remove();
    oldGrid.replaceWith(distribution);
    const rebuild = () => {
      rows.querySelectorAll('input').forEach(input => oldValues.set(input.name, input.value));
      rows.replaceChildren();
      const countries = [...geography.querySelectorAll('input[name="geo"]:checked')];
      countries.forEach(country => {
        const row = document.createElement('div'); row.className = 'traffic-row';
        const name = document.createElement('label'); name.textContent = country.parentElement.textContent.trim();
        const input = document.createElement('input'); input.name = `gs_${country.value}`; input.id = `traffic-${country.value}`; input.type = 'number'; input.min = '0'; input.max = '100'; input.step = 'any'; input.value = oldValues.get(input.name) ?? '';
        input.placeholder = 'Equal share'; name.htmlFor = input.id;
        const bar = document.createElement('div'); bar.className = 'traffic-track'; const fill = document.createElement('span'); bar.append(fill);
        const result = document.createElement('output'); result.setAttribute('for', input.id);
        row.append(name, input, bar, result); rows.append(row);
        input.oninput = update;
      });
      if (!countries.length) rows.textContent = 'Select countries above to configure their traffic share.';
      update();
    };
    function update() {
      const inputs = [...rows.querySelectorAll('input')];
      const weights = inputs.map(input => input.value.trim() === '' ? 100 / inputs.length : Math.max(0, Number(input.value) || 0));
      const total = weights.reduce((sum, value) => sum + value, 0);
      inputs.forEach((input, index) => { const share = total ? weights[index] / total * 100 : 100 / inputs.length; input.closest('.traffic-row').querySelector('.traffic-track span').style.width = `${share}%`; input.closest('.traffic-row').querySelector('output').textContent = `${share.toFixed(1)}%`; });
    }
    geography.addEventListener('change', event => { if (event.target.name === 'geo') rebuild(); });
    rebuild();
  }
}

function sourceFormEvents(form) {
  const controller = new AbortController();
  const cleanup = new MutationObserver(() => { if (!form.isConnected) { controller.abort(); cleanup.disconnect(); } });
  cleanup.observe(document.getElementById('pop'), {childList:true});
  return controller;
}
new MutationObserver(enhanceSourceForm).observe(document.getElementById('pop'), {childList:true});
