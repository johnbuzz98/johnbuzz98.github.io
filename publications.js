(() => {
  const list = document.getElementById('paper-list');
  const filters = document.getElementById('filters');
  const all = [...list.children];
  const split = all.indexOf(list.querySelectorAll('.publication-group')[1]);
  const selected = all.filter(item => item.hasAttribute('data-selected'))
    .sort((a, b) => Number(a.dataset.selected) - Number(b.dataset.selected));
  const views = {
    Selected: selected,
    All: all,
    Published: all.slice(0, split),
    Preprints: all.slice(split)
  };

  function show(name) {
    list.replaceChildren(...views[name]);
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', button.value === name);
    }
  }

  for (const [name, items] of Object.entries(views)) {
    const button = document.createElement('button');
    const count = items.filter(item => item.matches('article')).length;
    button.type = 'button';
    button.value = name;
    button.textContent = name === 'Selected' ? name : name + ' (' + count + ')';
    button.setAttribute('aria-controls', list.id);
    button.addEventListener('click', () => show(name));
    filters.append(button);
  }
  show('Selected');
  filters.hidden = false;

  // A news link can target a paper outside the active filter.
  function revealPaper() {
    const paper = all.find(item => item.id && '#' + item.id === location.hash);
    if (paper && !paper.isConnected) {
      show('All');
      paper.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealPaper);
  revealPaper();
})();
